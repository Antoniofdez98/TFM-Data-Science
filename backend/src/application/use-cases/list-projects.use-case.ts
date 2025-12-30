import { Injectable, Inject } from '@nestjs/common';
import { IProjectRepository } from '@domain/repositories/project.repository.interface';
import { IAuthorRepository } from '@domain/repositories/author.repository.interface';
import { ProjectResponseDto } from '../dtos/project-response.dto';

/**
 * Caso de Uso: Listar Proyectos
 *
 * Lista todos los proyectos guardados en la base de datos con sus autores
 * poblados (populados/hydrated).
 *
 * PROBLEMA QUE RESUELVE:
 * Los proyectos en MongoDB solo tienen authorIds (referencias), pero el
 * frontend necesita los datos completos de los autores (nombre, apellido, etc.)
 *
 * SOLUCIÓN IMPLEMENTADA:
 * 1. Cargar todos los proyectos de MongoDB (solo tienen authorIds)
 * 2. Extraer todos los authorIds únicos de todos los proyectos
 * 3. Cargar TODOS los autores en UNA SOLA CONSULTA (eficiencia)
 * 4. Crear un Map para lookup O(1) de autores por ID
 * 5. Popular cada proyecto con sus autores correspondientes
 * 6. Retornar DTOs con autores completos
 *
 * VENTAJAS DE ESTE DISEÑO:
 * ✅ Solo 2 consultas a BD (proyectos + autores) en lugar de N+1
 * ✅ Lookup eficiente con Map (O(1))
 * ✅ Autores compartidos se cargan una sola vez
 * ✅ Escalable para muchos proyectos
 */
@Injectable()
export class ListProjectsUseCase {
  constructor(
    @Inject(IProjectRepository)
    private readonly projectRepository: IProjectRepository,
    @Inject(IAuthorRepository)
    private readonly authorRepository: IAuthorRepository,
  ) {}

  /**
   * Ejecuta el caso de uso de listado
   *
   * @param limit - Número máximo de proyectos a retornar (default: 50)
   * @param skip - Número de proyectos a saltar para paginación (default: 0)
   * @param userId - GUID del usuario (opcional, UUID).
   *   - Si se proporciona: filtra solo proyectos del usuario (createdBy = userId)
   *   - Si es undefined: retorna solo proyectos públicos (createdBy = null)
   * @returns Array de DTOs de proyectos con autores poblados
   */
  async execute(
    limit: number = 50,
    skip: number = 0,
    userId?: string,
  ): Promise<ProjectResponseDto[]> {
    // === PASO 1: CARGAR PROYECTOS ===
    console.log('[LIST PROJECTS USE CASE] 📋 Consultando proyectos en MongoDB...');
    console.log(
      '[LIST PROJECTS USE CASE] Parámetros - Limit:',
      limit,
      'Skip:',
      skip,
      'UserId:',
      userId || 'PUBLIC',
    );

    // Lógica de filtrado:
    // - userId presente → proyectos del usuario específico (createdBy = userId)
    // - userId undefined → proyectos públicos (createdBy = null)
    let projects;
    if (userId) {
      // Proyectos privados del usuario
      projects = await this.projectRepository.findByUser(userId, limit, skip);
      console.log('[LIST PROJECTS USE CASE] 🔒 Filtrando proyectos del usuario:', userId);
    } else {
      // Proyectos públicos (createdBy = null)
      projects = await this.projectRepository.findPublic(limit, skip);
      console.log('[LIST PROJECTS USE CASE] 🌐 Obteniendo proyectos PÚBLICOS');
    }

    console.log('[LIST PROJECTS USE CASE] ✅ Proyectos recuperados:', projects.length);

    // === PASO 2: EXTRAER IDS ÚNICOS DE AUTORES ===
    // flatMap extrae todos los authorIds de todos los proyectos
    // new Set elimina duplicados (mismo autor en múltiples proyectos)
    // [...] convierte el Set de vuelta a array
    const allAuthorIds = [...new Set(projects.flatMap((p) => p.authorIds))] as string[];
    console.log('[LIST PROJECTS USE CASE] 👥 Cargando', allAuthorIds.length, 'autores únicos...');

    // === PASO 3: CARGAR TODOS LOS AUTORES EN UNA CONSULTA ===
    // CRÍTICO: En lugar de hacer N consultas (una por proyecto), hacemos
    // UNA SOLA consulta que trae todos los autores necesarios.
    // Esto evita el problema de rendimiento N+1 queries.
    const authors = await this.authorRepository.findByIds(allAuthorIds);

    // === PASO 4: CREAR MAP PARA LOOKUP EFICIENTE ===
    // Map permite buscar autores por ID en tiempo O(1) constante
    // Es mucho más eficiente que buscar en array con find() que es O(n)
    const authorMap = new Map(authors.map((a) => [a.id, a]));

    // === PASO 5: POPULAR PROYECTOS CON AUTORES Y CREAR DTOS ===
    return projects.map((project) => {
      // Para cada proyecto, convertimos sus authorIds en objetos Author completos
      const projectAuthors = project.authorIds
        .map((id) => authorMap.get(id)) // Lookup O(1) en el Map
        .filter((a) => a !== undefined) // Filtrar IDs inválidos
        .map((a) => ({
          // Transformar a formato DTO
          authId: a!.scopusAuthorId,
          authName: a!.indexedName,
          fullName: a!.fullName,
        }));

      // Crear DTO con todos los datos del proyecto + autores poblados
      return new ProjectResponseDto({
        id: project.id,
        scopusId: project.scopusId,
        title: project.title,
        abstract: project.abstract,
        publicationName: project.publicationName,
        publicationDate: project.publicationDate,
        authors: projectAuthors, // Autores completos, no solo IDs
        keywords: project.keywords,
        affiliations: project.affiliations,
        citationCount: project.citationCount,
        doi: project.doi,
        url: project.url,
        openAccess: project.openAccess,
        coverDate: project.coverDate,
        volume: project.volume,
        issueIdentifier: project.issueIdentifier,
        pageRange: project.pageRange,
        createdBy: project.createdBy,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      });
    });
  }
}
