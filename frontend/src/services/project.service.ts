import { apiService } from './api.service';
import { Project, ScopusSearchResult } from '@/types/project';

class ProjectService {
  /**
   * Buscar artículos en Scopus (sin guardar en BD)
   */
  async searchScopus(
    query: string,
    limit: number = 25,
    start: number = 0
  ): Promise<ScopusSearchResult> {
    const token = this.getToken();
    const response = await apiService.get<ScopusSearchResult>('/projects/search/scopus', {
      params: {
        query,
        limit: limit.toString(),
        start: start.toString(),
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  }

  /**
   * Importar un artículo de Scopus a la base de datos
   */
  async importFromScopus(scopusId: string): Promise<Project> {
    const token = this.getToken();
    const response = await apiService.post<Project>(
      '/projects/import/scopus',
      { scopusId },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response;
  }

  /**
   * Obtener lista de proyectos públicos (sin autenticación)
   */
  async getPublicProjects(limit: number = 50, skip: number = 0): Promise<Project[]> {
    const response = await apiService.get<Project[]>('/projects/public', {
      params: {
        limit: limit.toString(),
        skip: skip.toString(),
      },
    });
    return response;
  }

  /**
   * Obtener lista de proyectos guardados del usuario autenticado
   */
  async getMyProjects(limit: number = 50, skip: number = 0): Promise<Project[]> {
    const token = this.getToken();
    const response = await apiService.get<Project[]>('/projects/my-projects', {
      params: {
        limit: limit.toString(),
        skip: skip.toString(),
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  }

  /**
   * Obtener lista de proyectos guardados (deprecado - usar getMyProjects)
   */
  async getProjects(limit: number = 50, skip: number = 0): Promise<Project[]> {
    const token = this.getToken();
    const response = await apiService.get<Project[]>('/projects/my-projects', {
      params: {
        limit: limit.toString(),
        skip: skip.toString(),
      },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response;
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }
}

export const projectService = new ProjectService();
