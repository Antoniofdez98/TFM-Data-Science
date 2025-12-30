import { Author } from '../entities/author.entity';

export interface IAuthorRepository {
  findById(id: string): Promise<Author | null>;
  findByScopusAuthorId(scopusAuthorId: string): Promise<Author | null>;
  findByIds(ids: string[]): Promise<Author[]>;
  findAll(limit?: number, skip?: number): Promise<Author[]>;
  search(query: string, limit?: number): Promise<Author[]>;
  save(author: Author): Promise<Author>;
  update(id: string, authorData: Partial<Author>): Promise<Author>;
  delete(id: string): Promise<void>;
  existsByScopusAuthorId(scopusAuthorId: string): Promise<boolean>;
  findOrCreate(scopusAuthorId: string, authorData: Partial<Author>): Promise<Author>;
  incrementPublicationCount(id: string): Promise<void>;
}

export const IAuthorRepository = Symbol('IAuthorRepository');
