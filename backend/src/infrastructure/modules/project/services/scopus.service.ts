import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

export interface ScopusSearchResult {
  'search-results': {
    'opensearch:totalResults': string;
    'opensearch:startIndex': string;
    'opensearch:itemsPerPage': string;
    entry?: ScopusEntry[];
  };
}

export interface ScopusEntry {
  '@_fa': string;
  eid: string;
  'dc:title': string;
  'dc:creator': string;
  'prism:publicationName': string;
  'prism:coverDate': string;
  'prism:doi'?: string;
  'citedby-count': string;
  affiliation?: ScopusAffiliation[];
  author?: ScopusAuthor[];
  authkeywords?: string;
  openaccess?: string;
  'prism:volume'?: string;
  'prism:issueIdentifier'?: string;
  'prism:pageRange'?: string;
  link: ScopusLink[];
}

export interface ScopusAffiliation {
  affilname: string;
  'affiliation-city'?: string;
  'affiliation-country'?: string;
}

export interface ScopusAuthor {
  authid?: string;
  authname?: string;
  'given-name'?: string;
  surname?: string;
  '@auid'?: string; // ID en respuesta de detalles completos
  'ce:indexed-name'?: string; // Nombre indexado
  'ce:given-name'?: string; // Nombre en respuesta de detalles
  'ce:surname'?: string; // Apellido en respuesta de detalles
}

export interface ScopusLink {
  '@_fa': string;
  '@ref': string;
  '@href': string;
}

export interface ScopusAbstractRetrieval {
  'abstracts-retrieval-response': {
    coredata: {
      'dc:title': string;
      'dc:description'?: string;
      'prism:publicationName': string;
      'prism:coverDate': string;
      'prism:doi'?: string;
      'citedby-count': string;
      'dc:creator'?: string;
      openaccess?: string;
      'prism:volume'?: string;
      'prism:issueIdentifier'?: string;
      'prism:pageRange'?: string;
      authkeywords?: string;
      link?: ScopusLink[];
    };
    authors?: {
      author: ScopusAuthor[];
    };
    affiliation?: ScopusAffiliation[];
  };
}

@Injectable()
export class ScopusService {
  private readonly axiosInstance: AxiosInstance;
  private readonly apiKey: string;
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('SCOPUS_API_KEY', '');
    this.baseUrl = this.configService.get<string>(
      'SCOPUS_API_BASE_URL',
      'https://api.elsevier.com/content',
    );

    this.axiosInstance = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'X-ELS-APIKey': this.apiKey,
        Accept: 'application/json',
      },
    });
  }

  /**
   * Buscar artículos en Scopus
   * @param query - Consulta de búsqueda (ej: "machine learning", "AUTHOR-NAME(Smith)")
   * @param limit - Número de resultados (máximo 25 por request en plan gratuito)
   * @param start - Índice de inicio para paginación
   */
  async searchArticles(
    query: string,
    limit: number = 25,
    start: number = 0,
  ): Promise<ScopusSearchResult> {
    console.log('[SCOPUS SERVICE] 🌐 Llamando a Scopus Search API...');
    console.log('[SCOPUS SERVICE] Endpoint: /search/scopus');
    console.log('[SCOPUS SERVICE] Query:', query);
    console.log('[SCOPUS SERVICE] Count:', limit, 'Start:', start);

    try {
      const response = await this.axiosInstance.get<ScopusSearchResult>('/search/scopus', {
        params: {
          query,
          count: limit,
          start,
          field:
            'eid,dc:title,dc:creator,prism:publicationName,prism:coverDate,prism:doi,citedby-count,affiliation,author,authkeywords,openaccess,prism:volume,prism:issueIdentifier,prism:pageRange',
        },
      });

      console.log('[SCOPUS SERVICE] ✅ Respuesta exitosa de Scopus');
      console.log(
        '[SCOPUS SERVICE] Total de resultados:',
        response.data['search-results']['opensearch:totalResults'],
      );
      return response.data;
    } catch (error: any) {
      console.error(
        '[SCOPUS SERVICE] ❌ Error en búsqueda:',
        error.response?.status,
        error.response?.statusText,
      );
      console.error('[SCOPUS SERVICE] Detalles:', error.response?.data);
      throw new Error(
        `Error searching Scopus: ${error.response?.data?.['service-error']?.status?.statusText || error.message}`,
      );
    }
  }

  /**
   * Obtener detalles completos de un artículo por EID o DOI
   * @param identifier - EID o DOI del artículo
   */
  async getArticleDetails(identifier: string): Promise<ScopusAbstractRetrieval> {
    if (!identifier || identifier.trim() === '') {
      console.error('[SCOPUS SERVICE] ❌ Error: Identificador vacío');
      throw new Error('No resource identifier provided');
    }

    console.log('[SCOPUS SERVICE] 🌐 Obteniendo detalles del artículo...');
    console.log('[SCOPUS SERVICE] Identifier:', identifier);

    try {
      // Scopus requiere el prefijo /eid/ para EIDs y el parámetro view
      const url = `/abstract/eid/${identifier}`;
      console.log('[SCOPUS SERVICE] Endpoint:', url);
      console.log('[SCOPUS SERVICE] Parámetros: view=FULL');

      const response = await this.axiosInstance.get<ScopusAbstractRetrieval>(url, {
        params: {
          view: 'FULL', // Vista completa del artículo
        },
      });

      console.log('[SCOPUS SERVICE] ✅ Respuesta exitosa de Scopus');
      console.log(
        '[SCOPUS SERVICE] Título:',
        response.data['abstracts-retrieval-response'].coredata['dc:title'],
      );
      console.log(
        '[SCOPUS SERVICE] Citaciones:',
        response.data['abstracts-retrieval-response'].coredata['citedby-count'],
      );
      return response.data;
    } catch (error: any) {
      console.error('[SCOPUS SERVICE] ❌ Error al obtener detalles del artículo');
      console.error('[SCOPUS SERVICE] Status:', error.response?.status, error.response?.statusText);
      console.error(
        '[SCOPUS SERVICE] Datos del error:',
        JSON.stringify(error.response?.data, null, 2),
      );
      throw new Error(
        `Error retrieving article details: ${error.response?.data?.['service-error']?.status?.statusText || error.message}`,
      );
    }
  }

  /**
   * Buscar por autor
   * @param authorName - Nombre del autor
   * @param limit - Número de resultados
   */
  async searchByAuthor(authorName: string, limit: number = 25): Promise<ScopusSearchResult> {
    const query = `AUTHOR-NAME(${authorName})`;
    return this.searchArticles(query, limit);
  }

  /**
   * Buscar por palabra clave
   * @param keyword - Palabra clave
   * @param limit - Número de resultados
   */
  async searchByKeyword(keyword: string, limit: number = 25): Promise<ScopusSearchResult> {
    const query = `KEY(${keyword})`;
    return this.searchArticles(query, limit);
  }

  /**
   * Buscar por afiliación/institución
   * @param affiliation - Nombre de la institución
   * @param limit - Número de resultados
   */
  async searchByAffiliation(affiliation: string, limit: number = 25): Promise<ScopusSearchResult> {
    const query = `AFFIL(${affiliation})`;
    return this.searchArticles(query, limit);
  }
}
