import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProjectDocument, ProjectSchema } from './schemas/project.schema';
import { AuthorDocument, AuthorSchema } from '../author/schemas/author.schema';
import { ProjectController } from './project.controller';
import { ScopusService } from './services/scopus.service';
import { ProjectRepository } from '@infrastructure/repositories/project.repository';
import { AuthorRepository } from '@infrastructure/repositories/author.repository';
import { IProjectRepository } from '@domain/repositories/project.repository.interface';
import { IAuthorRepository } from '@domain/repositories/author.repository.interface';
import { SearchScopusUseCase } from '@application/use-cases/search-scopus.use-case';
import { ImportFromScopusUseCase } from '@application/use-cases/import-from-scopus.use-case';
import { ListProjectsUseCase } from '@application/use-cases/list-projects.use-case';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ProjectDocument.name, schema: ProjectSchema },
      { name: AuthorDocument.name, schema: AuthorSchema },
    ]),
  ],
  controllers: [ProjectController],
  providers: [
    ScopusService,
    {
      provide: IProjectRepository,
      useClass: ProjectRepository,
    },
    {
      provide: IAuthorRepository,
      useClass: AuthorRepository,
    },
    SearchScopusUseCase,
    ImportFromScopusUseCase,
    ListProjectsUseCase,
  ],
  exports: [ScopusService, IProjectRepository, IAuthorRepository],
})
export class ProjectModule {}
