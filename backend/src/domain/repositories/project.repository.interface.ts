import { Project, Author } from '../entities/project.entity';

export interface IProjectRepository {
  findById(id: string): Promise<Project | null>;
  findByScopusId(scopusId: string): Promise<Project | null>;
  findByScopusIdAndUser(scopusId: string, userId: string): Promise<Project | null>;
  findAll(limit?: number, skip?: number): Promise<Project[]>;
  findByUser(userId: string, limit?: number, skip?: number): Promise<Project[]>;
  findPublic(limit?: number, skip?: number): Promise<Project[]>;
  search(query: string, limit?: number): Promise<Project[]>;
  save(project: Project): Promise<Project>;
  update(id: string, project: Partial<Project>): Promise<Project>;
  delete(id: string): Promise<void>;
  existsByScopusId(scopusId: string): Promise<boolean>;
  findByAuthor(authorName: string, limit?: number): Promise<Project[]>;
  findByKeyword(keyword: string, limit?: number): Promise<Project[]>;
}

export const IProjectRepository = Symbol('IProjectRepository');
