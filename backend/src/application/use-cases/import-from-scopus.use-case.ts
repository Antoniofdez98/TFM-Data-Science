import { Injectable, Inject, ConflictException } from '@nestjs/common';
import { IProjectRepository } from '@domain/repositories/project.repository.interface';
import { IAuthorRepository } from '@domain/repositories/author.repository.interface';
import { Project } from '@domain/entities/project.entity';
import { Author } from '@domain/entities/author.entity';
import { ProjectResponseDto } from '../dtos/project-response.dto';
import {
  ScopusService,
  ScopusEntry,
} from '@infrastructure/modules/project/services/scopus.service';

/**
 * Caso de Uso: Importar Artículo desde Scopus
 *
 * Este es uno de los casos de uso más importantes del sistema. Implementa
 * el flujo completo de importación de artículos científicos desde Scopus
 * con normalización automática de autores.
 *
 * FLUJO COMPLETO:
 * 1. Verificar que el artículo no exista ya en la BD (por scopusId)
 * 2. Consultar detalles completos del artículo en Scopus API
 * 3. Procesar cada autor del artículo:
 *    a. Buscar si ya existe en BD por scopusAuthorId
 *    b. Si existe → reutilizar e incrementar publicationCount
 *    c. Si NO existe → crear nuevo autor con publicationCount = 0
 * 4. Crear proyecto con referencias (authorIds) a los autores
 * 5. Incrementar contador de publicaciones de cada autor
 * 6. Guardar proyecto en MongoDB
 * 7. Retornar DTO con autores poblados
 *
 * VENTAJAS DE ESTE DISEÑO:
 * ✅ Evita duplicación de autores en la BD
 * ✅ Autores compartidos entre proyectos se reutilizan
 * ✅ Contador automático de publicaciones por autor
 * ✅ Búsquedas y actualizaciones más eficientes
 */
@Injectable()
export class ImportFromScopusUseCase {
  constructor(
    @Inject(IProjectRepository)
    private readonly projectRepository: IProjectRepository,
    @Inject(IAuthorRepository)
    private readonly authorRepository: IAuthorRepository,
    private readonly scopusService: ScopusService,
  ) {}

  /**
   * Ejecuta el caso de uso de importación
   *
   * @param scopusId - ID único del artículo en Scopus (eid o doi)
   * @param userId - GUID del usuario que importa (opcional, UUID)
   * @returns DTO del proyecto guardado con autores poblados
   * @throws ConflictException si el artículo ya existe
   * @throws Error si scopusId es inválido o Scopus API falla
   */
  async execute(scopusId: string, userId?: string): Promise<ProjectResponseDto> {
    // === VALIDACIÓN INICIAL ===
    if (!scopusId || scopusId.trim() === '') {
      console.log('[IMPORT USE CASE] ❌ Error: scopusId vacío o inválido');
      throw new Error('scopusId is required and cannot be empty');
    }

    console.log('\n[IMPORT USE CASE] ========================================');
    console.log('[IMPORT USE CASE] 📥 Iniciando importación de artículo');
    console.log('[IMPORT USE CASE] Scopus ID:', scopusId);
    console.log('[IMPORT USE CASE] User ID:', userId || 'No autenticado');
    console.log('[IMPORT USE CASE] ========================================\n');

    // === PASO 1: VERIFICAR DUPLICADOS POR USUARIO ===
    // Verificamos si ESTE USUARIO ya importó este artículo específicamente.
    // Otros usuarios SÍ pueden importar el mismo artículo.
    if (userId) {
      console.log('[IMPORT USE CASE] 🔍 Verificando si el usuario ya importó este artículo...');
      const existing = await this.projectRepository.findByScopusIdAndUser(scopusId, userId);
      if (existing) {
        console.log(
          '[IMPORT USE CASE] ❌ El usuario ya importó este artículo con ID:',
          existing.id,
        );
        throw new ConflictException('You have already imported this project');
      }
      console.log('[IMPORT USE CASE] ✅ El usuario no ha importado este artículo, procediendo...');
    } else {
      console.log('[IMPORT USE CASE] ⚠️ No hay userId, omitiendo verificación de duplicados');
    }

    // === PASO 2: CONSULTAR SCOPUS API ===
    // Obtenemos los detalles completos del artículo desde la API de Elsevier
    console.log('[IMPORT USE CASE] 📡 Consultando detalles del artículo en Scopus API...');
    const scopusData = await this.scopusService.getArticleDetails(scopusId);
    const coredata = scopusData['abstracts-retrieval-response'].coredata;
    console.log('[IMPORT USE CASE] ✅ Datos recibidos de Scopus - Título:', coredata['dc:title']);

    // === PASO 3: PROCESAR AUTORES (NORMALIZACIÓN) ===
    // Este es el corazón del sistema de normalización de autores
    const authorIds: string[] = [];
    const authorsData = scopusData['abstracts-retrieval-response'].authors?.author || [];
    const authorArray = Array.isArray(authorsData) ? authorsData : [authorsData];

    console.log('[IMPORT USE CASE] 👥 Procesando', authorArray.length, 'autores...');

    // Iteramos sobre cada autor del artículo
    for (const authorData of authorArray) {
      if (authorData) {
        // IMPORTANTE: Scopus API devuelve campos diferentes según el endpoint:
        // - En búsqueda: authid, authname
        // - En detalles: @auid, ce:given-name, ce:surname, ce:indexed-name
        // Por eso hacemos fallback con ||
        const authId = authorData['@auid'] || authorData.authid;
        const givenName = authorData['ce:given-name'] || authorData['given-name'] || '';
        const surname = authorData['ce:surname'] || authorData.surname || '';
        const indexedName = authorData['ce:indexed-name'] || authorData.authname || '';
        const fullName = `${givenName} ${surname}`.trim() || indexedName;

        if (authId) {
          // PATRÓN FIND-OR-CREATE:
          // 1. Si el autor ya existe (por scopusAuthorId) → lo reutiliza
          // 2. Si NO existe → crea nuevo registro en colección 'authors'
          // Esto evita duplicación de autores en la base de datos
          const author = await this.authorRepository.findOrCreate(authId, {
            indexedName,
            fullName,
            givenName,
            surname,
          });

          // Guardamos el ID del autor para la referencia en el proyecto
          authorIds.push(author.id);

          // Incrementamos el contador de publicaciones del autor
          // Usa operador atómico $inc de MongoDB para evitar race conditions
          await this.authorRepository.incrementPublicationCount(author.id);

          console.log(
            '[IMPORT USE CASE] ✅ Autor procesado:',
            author.fullName,
            '(ID:',
            author.id,
            ')',
          );
        } else {
          // Algunos autores en Scopus pueden no tener ID, los omitimos
          console.log('[IMPORT USE CASE] ⚠️ Autor sin ID de Scopus, omitido:', fullName);
        }
      }
    }

    console.log('[IMPORT USE CASE] ✅ Total de autores procesados:', authorIds.length);

    // === PASO 4: EXTRAER AFILIACIONES ===
    // Las afiliaciones son las instituciones asociadas al artículo
    const affiliations: string[] = [];
    const affiliationsData = scopusData['abstracts-retrieval-response'].affiliation;

    if (affiliationsData) {
      // Puede venir como array o como objeto único, normalizamos a array
      const affiliationArray = Array.isArray(affiliationsData)
        ? affiliationsData
        : [affiliationsData];
      for (const affil of affiliationArray) {
        if (affil && affil.affilname) {
          affiliations.push(affil.affilname);
        }
      }
    }

    // === PASO 5: EXTRAER KEYWORDS ===
    // Las keywords vienen separadas por pipe | en Scopus
    const keywords = coredata.authkeywords?.split('|').map((k) => k.trim()) || [];

    // === PASO 6: EXTRAER URL DEL ARTÍCULO ===
    // Buscamos el link con @ref = 'scopus' para obtener la URL en Scopus
    const url = coredata.link?.find((l) => l['@ref'] === 'scopus')?.['@href'];

    // === PASO 7: CREAR ENTIDAD DE PROYECTO ===
    // Usamos el factory method create() para crear una instancia inmutable
    // IMPORTANTE: authorIds contiene REFERENCIAS a la colección de autores,
    // NO los autores embedidos (patrón de normalización)
    const project = Project.create(
      '', // MongoDB generará el ID automáticamente
      scopusId,
      coredata['dc:title'],
      coredata['dc:description'] || 'No abstract available',
      coredata['prism:publicationName'],
      new Date(coredata['prism:coverDate']),
      authorIds, // Array de ObjectIds de autores (REFERENCIAS, no objetos)
      keywords,
      affiliations,
      parseInt(coredata['citedby-count'] || '0'),
      coredata['prism:doi'],
      url,
      coredata.openaccess === '1', // Convierte '1' a boolean true
      coredata['prism:coverDate'],
      coredata['prism:volume'],
      coredata['prism:issueIdentifier'],
      coredata['prism:pageRange'],
      userId,
    );

    // === PASO 8: GUARDAR PROYECTO EN MONGODB ===
    console.log('[IMPORT USE CASE] 💾 Guardando proyecto en MongoDB...');
    console.log('[IMPORT USE CASE] Título:', project.title);
    console.log('[IMPORT USE CASE] Autores referenciados:', authorIds.length);
    console.log('[IMPORT USE CASE] Keywords:', keywords.length);
    console.log('[IMPORT USE CASE] Afiliaciones:', affiliations.length);
    const saved = await this.projectRepository.save(project);
    console.log('[IMPORT USE CASE] ✅ Proyecto guardado exitosamente con ID:', saved.id);
    console.log('[IMPORT USE CASE] ========================================\n');

    // === PASO 9: POPULAR AUTORES PARA RESPUESTA ===
    // El proyecto tiene solo authorIds (referencias), pero el DTO necesita
    // los datos completos de los autores. Los cargamos de la colección 'authors'
    const authors = await this.authorRepository.findByIds(saved.authorIds);

    // === PASO 10: CREAR Y RETORNAR DTO ===
    // Construimos el DTO con toda la información, incluyendo autores poblados
    return new ProjectResponseDto({
      id: saved.id,
      scopusId: saved.scopusId,
      title: saved.title,
      abstract: saved.abstract,
      publicationName: saved.publicationName,
      publicationDate: saved.publicationDate,
      // Transformamos entidades Author a objetos simples para el DTO
      authors: authors.map((a) => ({
        authId: a.scopusAuthorId,
        authName: a.indexedName,
        fullName: a.fullName,
      })),
      keywords: saved.keywords,
      affiliations: saved.affiliations,
      citationCount: saved.citationCount,
      doi: saved.doi,
      url: saved.url,
      openAccess: saved.openAccess,
      coverDate: saved.coverDate,
      volume: saved.volume,
      issueIdentifier: saved.issueIdentifier,
      pageRange: saved.pageRange,
      createdBy: saved.createdBy,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    });
  }
}
