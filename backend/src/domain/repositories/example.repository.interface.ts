// Repository interfaces (ports) go here
// These define the contract that infrastructure adapters must implement

import { ExampleEntity } from '../entities/example.entity';

export interface IExampleRepository {
  findById(id: string): Promise<ExampleEntity | null>;
  findAll(): Promise<ExampleEntity[]>;
  save(entity: ExampleEntity): Promise<ExampleEntity>;
  delete(id: string): Promise<void>;
}

export const IExampleRepository = Symbol('IExampleRepository');
