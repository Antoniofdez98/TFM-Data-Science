import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { IProjectRepository } from '@domain/repositories/project.repository.interface';
import { Project } from '@domain/entities/project.entity';
import { ProjectDocument } from '../modules/project/schemas/project.schema';

@Injectable()
export class ProjectRepository implements IProjectRepository {
  constructor(
    @InjectModel(ProjectDocument.name)
    private readonly projectModel: Model<ProjectDocument>,
  ) {}

  async findById(id: string): Promise<Project | null> {
    const doc = await this.projectModel.findById(id).exec();
    return doc ? this.toDomain(doc) : null;
  }

  async findByScopusId(scopusId: string): Promise<Project | null> {
    console.log('[PROJECT REPOSITORY] 🔍 Buscando proyecto por Scopus ID:', scopusId);
    const doc = await this.projectModel.findOne({ scopusId }).exec();
    if (doc) {
      console.log('[PROJECT REPOSITORY] ✅ Proyecto encontrado:', doc._id);
    } else {
      console.log('[PROJECT REPOSITORY] ℹ️ Proyecto no encontrado');
    }
    return doc ? this.toDomain(doc) : null;
  }

  /**
   * Busca un proyecto por scopusId Y usuario específico
   *
   * Verifica si un usuario ya ha importado un artículo particular.
   * Permite que diferentes usuarios importen el mismo artículo.
   *
   * @param scopusId - ID del artículo en Scopus
   * @param userId - GUID del usuario
   * @returns Proyecto si el usuario ya lo importó, null si no
   */
  async findByScopusIdAndUser(scopusId: string, userId: string): Promise<Project | null> {
    console.log('[PROJECT REPOSITORY] 🔍 Buscando proyecto por Scopus ID y Usuario');
    console.log('[PROJECT REPOSITORY] Scopus ID:', scopusId, '| User:', userId);
    const doc = await this.projectModel.findOne({ scopusId, createdBy: userId }).exec();
    if (doc) {
      console.log('[PROJECT REPOSITORY] ✅ El usuario ya importó este proyecto:', doc._id);
    } else {
      console.log('[PROJECT REPOSITORY] ℹ️ El usuario no ha importado este proyecto');
    }
    return doc ? this.toDomain(doc) : null;
  }

  async findAll(limit: number = 50, skip: number = 0): Promise<Project[]> {
    console.log('[PROJECT REPOSITORY] 📋 Consultando proyectos - Limit:', limit, 'Skip:', skip);
    const docs = await this.projectModel
      .find()
      .sort({ publicationDate: -1 })
      .limit(limit)
      .skip(skip)
      .exec();
    console.log('[PROJECT REPOSITORY] ✅ Proyectos encontrados:', docs.length);
    return docs.map((doc) => this.toDomain(doc));
  }

  /**
   * Busca proyectos creados por un usuario específico
   *
   * Filtra proyectos por el campo createdBy para que cada usuario
   * vea solo sus propios proyectos importados.
   *
   * @param userId - GUID del usuario (UUID)
   * @param limit - Número máximo de proyectos
   * @param skip - Número de proyectos a saltar (paginación)
   * @returns Proyectos del usuario ordenados por fecha descendente
   */
  async findByUser(userId: string, limit: number = 50, skip: number = 0): Promise<Project[]> {
    console.log('[PROJECT REPOSITORY] 👤 Consultando proyectos del usuario:', userId);
    console.log('[PROJECT REPOSITORY] Parámetros - Limit:', limit, 'Skip:', skip);
    const docs = await this.projectModel
      .find({ createdBy: userId })
      .sort({ publicationDate: -1 })
      .limit(limit)
      .skip(skip)
      .exec();
    console.log('[PROJECT REPOSITORY] ✅ Proyectos del usuario encontrados:', docs.length);
    return docs.map((doc) => this.toDomain(doc));
  }

  /**
   * Busca proyectos públicos (sin usuario asignado)
   *
   * Retorna proyectos con createdBy = null, que son proyectos públicos
   * disponibles para consulta sin autenticación.
   *
   * @param limit - Número máximo de proyectos
   * @param skip - Número de proyectos a saltar (paginación)
   * @returns Proyectos públicos ordenados por fecha descendente
   */
  async findPublic(limit: number = 50, skip: number = 0): Promise<Project[]> {
    console.log('[PROJECT REPOSITORY] 🌐 Consultando proyectos PÚBLICOS');
    console.log('[PROJECT REPOSITORY] Parámetros - Limit:', limit, 'Skip:', skip);
    const docs = await this.projectModel
      .find({ createdBy: null })
      .sort({ publicationDate: -1 })
      .limit(limit)
      .skip(skip)
      .exec();
    console.log('[PROJECT REPOSITORY] ✅ Proyectos públicos encontrados:', docs.length);
    return docs.map((doc) => this.toDomain(doc));
  }

  async search(query: string, limit: number = 50): Promise<Project[]> {
    console.log('[PROJECT REPOSITORY] 🔍 Búsqueda de texto completo:', query);
    const docs = await this.projectModel
      .find({ $text: { $search: query } })
      .limit(limit)
      .exec();
    console.log('[PROJECT REPOSITORY] ✅ Resultados encontrados:', docs.length);
    return docs.map((doc) => this.toDomain(doc));
  }

  async save(project: Project): Promise<Project> {
    console.log('[PROJECT REPOSITORY] 💾 Guardando proyecto:', project.title);
    console.log('[PROJECT REPOSITORY] IDs de autores:', project.authorIds);
    const doc = new this.projectModel(this.toDocument(project));
    const saved = await doc.save();
    console.log('[PROJECT REPOSITORY] ✅ Proyecto guardado con ID:', saved._id);
    return this.toDomain(saved);
  }

  async update(id: string, projectData: Partial<Project>): Promise<Project> {
    const updated = await this.projectModel
      .findByIdAndUpdate(id, projectData as any, { new: true })
      .exec();
    return this.toDomain(updated!);
  }

  async delete(id: string): Promise<void> {
    await this.projectModel.findByIdAndDelete(id).exec();
  }

  async existsByScopusId(scopusId: string): Promise<boolean> {
    const count = await this.projectModel.countDocuments({ scopusId }).exec();
    return count > 0;
  }

  async findByAuthor(authorName: string, limit: number = 50): Promise<Project[]> {
    console.log('[PROJECT REPOSITORY] 🔍 Búsqueda por autor (requiere join):', authorName);
    // TODO: Implementar con populate de autores
    const docs = await this.projectModel.find().limit(limit).exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  async findByKeyword(keyword: string, limit: number = 50): Promise<Project[]> {
    const docs = await this.projectModel
      .find({
        keywords: { $regex: keyword, $options: 'i' },
      })
      .limit(limit)
      .exec();
    return docs.map((doc) => this.toDomain(doc));
  }

  private toDomain(doc: ProjectDocument): Project {
    return new Project(
      doc._id.toString(),
      doc.scopusId,
      doc.title,
      doc.abstract,
      doc.publicationName,
      doc.publicationDate,
      doc.authorIds.map((id) => id.toString()),
      doc.keywords,
      doc.affiliations,
      doc.citationCount,
      doc.doi,
      doc.url,
      doc.openAccess,
      doc.coverDate,
      doc.volume,
      doc.issueIdentifier,
      doc.pageRange,
      doc.createdBy,
      doc.createdAt,
      doc.updatedAt,
    );
  }

  private toDocument(project: Project): Partial<ProjectDocument> {
    return {
      scopusId: project.scopusId,
      title: project.title,
      abstract: project.abstract,
      publicationName: project.publicationName,
      publicationDate: project.publicationDate,
      authorIds: project.authorIds as any,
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
    };
  }
}
