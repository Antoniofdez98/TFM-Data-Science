import { Controller, Get, Post, Body, Query, UseGuards, Request } from '@nestjs/common';
import { SearchScopusDto } from '@application/dtos/search-scopus.dto';
import { ImportScopusDto } from '@application/dtos/import-scopus.dto';
import { SearchScopusUseCase } from '@application/use-cases/search-scopus.use-case';
import { ImportFromScopusUseCase } from '@application/use-cases/import-from-scopus.use-case';
import { ListProjectsUseCase } from '@application/use-cases/list-projects.use-case';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('projects')
export class ProjectController {
  constructor(
    private readonly searchScopusUseCase: SearchScopusUseCase,
    private readonly importFromScopusUseCase: ImportFromScopusUseCase,
    private readonly listProjectsUseCase: ListProjectsUseCase,
  ) {}

  /**
   * Listar proyectos públicos (sin autenticación requerida)
   *
   * Retorna proyectos con createdBy = null (proyectos públicos).
   * Permite consultar investigaciones sin necesidad de login.
   */
  @Get('public')
  async listPublicProjects(@Query('limit') limit?: string, @Query('skip') skip?: string) {
    const limitNum = limit ? parseInt(limit) : 50;
    const skipNum = skip ? parseInt(skip) : 0;

    console.log('[PROJECT CONTROLLER] 🌐 Listando proyectos PÚBLICOS');
    console.log('[PROJECT CONTROLLER] Límite:', limitNum, 'Skip:', skipNum);

    // Sin userId = retorna solo proyectos públicos (createdBy: null)
    const result = await this.listProjectsUseCase.execute(limitNum, skipNum, undefined);

    console.log('[PROJECT CONTROLLER] ✅ Encontrados', result.length, 'proyectos públicos');
    return result;
  }

  /**
   * Buscar artículos en Scopus (sin guardar)
   */
  @Get('search/scopus')
  @UseGuards(JwtAuthGuard)
  async searchScopus(@Query() searchDto: SearchScopusDto) {
    console.log('\n[PROJECT CONTROLLER] ========================================');
    console.log('[PROJECT CONTROLLER] 🔍 Búsqueda en Scopus iniciada');
    console.log('[PROJECT CONTROLLER] Query:', searchDto.query);
    console.log('[PROJECT CONTROLLER] Límite:', searchDto.limit || 25);
    console.log('[PROJECT CONTROLLER] ========================================\n');
    const result = await this.searchScopusUseCase.execute(searchDto);
    console.log(
      '[PROJECT CONTROLLER] ✅ Búsqueda completada. Resultados encontrados:',
      result.totalResults,
    );
    return result;
  }

  /**
   * Importar un artículo de Scopus a MongoDB
   */
  @Post('import/scopus')
  @UseGuards(JwtAuthGuard)
  async importFromScopus(@Body() importDto: ImportScopusDto, @Request() req: any) {
    console.log('\n[PROJECT CONTROLLER] ========================================');
    console.log('[PROJECT CONTROLLER] 📥 Importación desde Scopus iniciada');
    console.log('[PROJECT CONTROLLER] Scopus ID:', importDto.scopusId);
    console.log('[PROJECT CONTROLLER] Usuario:', req.user?.email || 'No autenticado');
    console.log('[PROJECT CONTROLLER] User GUID:', req.user?.guid);
    console.log('[PROJECT CONTROLLER] ========================================\n');
    const result = await this.importFromScopusUseCase.execute(importDto.scopusId, req.user?.guid);
    console.log('[PROJECT CONTROLLER] ✅ Proyecto importado exitosamente con ID:', result.id);
    return result;
  }

  /**
   * Listar proyectos guardados del usuario autenticado
   *
   * Lista los proyectos del usuario autenticado (filtrados por createdBy).
   * Cada usuario solo ve sus propios proyectos importados.
   * Requiere autenticación.
   */
  @Get('my-projects')
  @UseGuards(JwtAuthGuard)
  async listMyProjects(
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
    @Request() req?: any,
  ) {
    const limitNum = limit ? parseInt(limit) : 50;
    const skipNum = skip ? parseInt(skip) : 0;
    const userId = req?.user?.guid;

    console.log('[PROJECT CONTROLLER] 📋 Listando proyectos');
    console.log('[PROJECT CONTROLLER] Usuario:', req?.user?.email || 'No autenticado');
    console.log('[PROJECT CONTROLLER] User GUID:', userId);
    console.log('[PROJECT CONTROLLER] Límite:', limitNum, 'Skip:', skipNum);

    // Filtrar proyectos por usuario autenticado
    const result = await this.listProjectsUseCase.execute(limitNum, skipNum, userId);

    console.log('[PROJECT CONTROLLER] ✅ Encontrados', result.length, 'proyectos del usuario');
    return result;
  }
}
