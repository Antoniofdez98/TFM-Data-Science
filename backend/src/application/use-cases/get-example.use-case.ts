// Use cases go here
// These contain the business logic and orchestrate the flow of data

import { Injectable, Inject } from '@nestjs/common';
import { IExampleRepository } from '@domain/repositories/example.repository.interface';
import { ExampleEntity } from '@domain/entities/example.entity';

@Injectable()
export class GetExampleUseCase {
  constructor(
    @Inject(IExampleRepository)
    private readonly exampleRepository: IExampleRepository,
  ) {}

  async execute(id: string): Promise<ExampleEntity | null> {
    return this.exampleRepository.findById(id);
  }
}
