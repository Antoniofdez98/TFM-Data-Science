import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IAuthorRepository } from '@domain/repositories/author.repository.interface';
import { Author } from '@domain/entities/author.entity';
import { AuthorDocument } from '../modules/author/schemas/author.schema';

/**
 * Implementación del Repositorio de Autores
 *
 * Este repositorio maneja toda la persistencia de autores en MongoDB.
 * Implementa el patrón Repository de arquitectura hexagonal, separando
 * la lógica de dominio de los detalles de infraestructura.
 *
 * Responsabilidades principales:
 * - Buscar autores por ID de MongoDB o Scopus ID
 * - Implementar patrón findOrCreate para evitar duplicados
 * - Incrementar contadores de publicaciones
 * - Transformar entre entidades de dominio y documentos de MongoDB
 */
@Injectable()
export class AuthorRepository implements IAuthorRepository {
  constructor(
    @InjectModel(AuthorDocument.name)
    private readonly authorModel: Model<AuthorDocument>,
  ) {}

  /**
   * Busca un autor por su ID de MongoDB
   *
   * @param id - ObjectId del autor en MongoDB (como string)
   * @returns Author si existe, null si no se encuentra
   */
  async findById(id: string): Promise<Author | null> {
    console.log('[AUTHOR REPOSITORY] 🔍 Buscando autor por ID:', id);
    const doc = await this.authorModel.findById(id).exec();
    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Busca un autor por su ID de Scopus
   *
   * Este método es crucial para evitar duplicados. Antes de crear un nuevo
   * autor, siempre buscamos por scopusAuthorId para ver si ya existe.
   *
   * @param scopusAuthorId - ID único del autor en Scopus (@auid)
   * @returns Author si existe, null si no se encuentra
   */
  async findByScopusAuthorId(scopusAuthorId: string): Promise<Author | null> {
    console.log('[AUTHOR REPOSITORY] 🔍 Buscando autor por Scopus ID:', scopusAuthorId);
    const doc = await this.authorModel.findOne({ scopusAuthorId }).exec();
    if (doc) {
      console.log('[AUTHOR REPOSITORY] ✅ Autor encontrado:', doc.fullName);
    }
    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Busca múltiples autores por sus IDs de MongoDB
   *
   * Método optimizado para cargar varios autores de una vez.
   * Usado por ListProjectsUseCase para popular autores de proyectos.
   *
   * @param ids - Array de ObjectIds de autores
   * @returns Array de autores encontrados
   */
  async findByIds(ids: string[]): Promise<Author[]> {
    console.log('[AUTHOR REPOSITORY] 📋 Buscando autores por IDs:', ids.length);
    const docs = await this.authorModel.find({ _id: { $in: ids } }).exec();
    console.log('[AUTHOR REPOSITORY] ✅ Autores encontrados:', docs.length);
    return docs.map((doc) => this.toDomain(doc));
  }

  /**
   * Lista todos los autores con paginación
   *
   * Ordena por publicationCount descendente para mostrar los autores
   * más prolíficos primero.
   *
   * @param limit - Número máximo de autores a retornar (default: 50)
   * @param skip - Número de autores a saltar para paginación (default: 0)
   * @returns Array de autores ordenados por número de publicaciones
   */
  async findAll(limit: number = 50, skip: number = 0): Promise<Author[]> {
    const docs = await this.authorModel
      .find()
      .sort({ publicationCount: -1 })
      .limit(limit)
      .skip(skip)
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  /**
   * Busca autores usando búsqueda de texto completo
   *
   * Utiliza los índices de texto de MongoDB para buscar en fullName e indexedName.
   *
   * @param query - Texto a buscar en los nombres de autores
   * @param limit - Número máximo de resultados (default: 50)
   * @returns Array de autores que coinciden con la búsqueda
   */
  async search(query: string, limit: number = 50): Promise<Author[]> {
    const docs = await this.authorModel
      .find({ $text: { $search: query } })
      .limit(limit)
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  /**
   * Guarda un nuevo autor en la base de datos
   *
   * @param author - Entidad de autor a guardar
   * @returns Autor guardado con ID de MongoDB asignado
   */
  async save(author: Author): Promise<Author> {
    console.log('[AUTHOR REPOSITORY] 💾 Guardando autor:', author.fullName);
    const doc = new this.authorModel(this.toDocument(author));
    const saved = await doc.save();
    console.log('[AUTHOR REPOSITORY] ✅ Autor guardado con ID:', saved._id);
    return this.toDomain(saved);
  }

  /**
   * Actualiza un autor existente
   *
   * @param id - ObjectId del autor a actualizar
   * @param authorData - Datos parciales a actualizar
   * @returns Autor actualizado
   */
  async update(id: string, authorData: Partial<Author>): Promise<Author> {
    const updated = await this.authorModel
      .findByIdAndUpdate(id, authorData as any, { new: true })
      .exec();
    return this.toDomain(updated!);
  }

  /**
   * Elimina un autor de la base de datos
   *
   * @param id - ObjectId del autor a eliminar
   */
  async delete(id: string): Promise<void> {
    await this.authorModel.findByIdAndDelete(id).exec();
  }

  /**
   * Verifica si existe un autor con un Scopus ID específico
   *
   * @param scopusAuthorId - ID de Scopus a verificar
   * @returns true si existe, false si no
   */
  async existsByScopusAuthorId(scopusAuthorId: string): Promise<boolean> {
    const count = await this.authorModel.countDocuments({ scopusAuthorId }).exec();
    return count > 0;
  }

  /**
   * Implementa el patrón Find-or-Create para autores
   *
   * Este es el método MÁS IMPORTANTE del repositorio. Implementa la lógica
   * de normalización de la base de datos:
   *
   * 1. Primero busca si ya existe un autor con ese scopusAuthorId
   * 2. Si existe → lo retorna (REUTILIZACIÓN, no duplicación)
   * 3. Si NO existe → crea uno nuevo con publicationCount = 0
   *
   * Esto garantiza que:
   * ✅ Cada autor se almacena UNA SOLA VEZ por su Scopus ID
   * ✅ Autores compartidos entre proyectos se reutilizan
   * ✅ No hay duplicación de datos
   *
   * @param scopusAuthorId - ID único de Scopus del autor
   * @param authorData - Datos del autor (nombre, apellido, etc.)
   * @returns Autor existente o recién creado
   */
  async findOrCreate(scopusAuthorId: string, authorData: Partial<Author>): Promise<Author> {
    console.log('[AUTHOR REPOSITORY] 🔄 Buscar o crear autor:', scopusAuthorId);

    // PASO 1: Intentar encontrar autor existente
    let doc = await this.authorModel.findOne({ scopusAuthorId }).exec();

    if (doc) {
      // Autor YA EXISTE → Reutilizar (evita duplicados)
      console.log('[AUTHOR REPOSITORY] ✅ Autor existente encontrado:', doc.fullName);
      return this.toDomain(doc);
    }

    // PASO 2: Autor NO existe → Crear nuevo registro
    console.log('[AUTHOR REPOSITORY] 📝 Creando nuevo autor:', authorData.fullName);
    doc = new this.authorModel({
      scopusAuthorId,
      indexedName: authorData.indexedName,
      fullName: authorData.fullName,
      givenName: authorData.givenName,
      surname: authorData.surname,
      affiliationIds: authorData.affiliationIds || [],
      publicationCount: 0, // Inicia en 0, se incrementa al guardar proyecto
    });

    const saved = await doc.save();
    console.log('[AUTHOR REPOSITORY] ✅ Nuevo autor creado con ID:', saved._id);
    return this.toDomain(saved);
  }

  /**
   * Incrementa el contador de publicaciones de un autor
   *
   * Se llama automáticamente cada vez que se importa un proyecto que
   * incluye a este autor. Usa operador atómico $inc de MongoDB para
   * evitar condiciones de carrera.
   *
   * @param id - ObjectId del autor
   */
  async incrementPublicationCount(id: string): Promise<void> {
    await this.authorModel.findByIdAndUpdate(id, { $inc: { publicationCount: 1 } }).exec();
  }

  /**
   * Convierte un documento de MongoDB a entidad de dominio
   *
   * Patrón Mapper: Transforma datos de infraestructura (MongoDB)
   * a entidades de dominio puras (independientes de la BD).
   *
   * @param doc - Documento de Mongoose
   * @returns Entidad Author de dominio
   */
  private toDomain(doc: AuthorDocument): Author {
    return new Author(
      doc._id.toString(),
      doc.scopusAuthorId,
      doc.indexedName,
      doc.fullName,
      doc.givenName,
      doc.surname,
      doc.affiliationIds,
      doc.publicationCount,
      doc.createdAt,
      doc.updatedAt,
    );
  }

  /**
   * Convierte una entidad de dominio a documento de MongoDB
   *
   * Patrón Mapper inverso: Transforma entidad de dominio a formato
   * que Mongoose puede persistir en MongoDB.
   *
   * @param author - Entidad Author de dominio
   * @returns Objeto plano para Mongoose
   */
  private toDocument(author: Author): Partial<AuthorDocument> {
    return {
      scopusAuthorId: author.scopusAuthorId,
      indexedName: author.indexedName,
      fullName: author.fullName,
      givenName: author.givenName,
      surname: author.surname,
      affiliationIds: author.affiliationIds,
      publicationCount: author.publicationCount,
    };
  }
}
