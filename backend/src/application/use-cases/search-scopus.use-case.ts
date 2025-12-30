import { Injectable, Inject } from '@nestjs/common';
import { ScopusService } from '@infrastructure/modules/project/services/scopus.service';
import { SearchScopusDto } from '../dtos/search-scopus.dto';

@Injectable()
export class SearchScopusUseCase {
  constructor(private readonly scopusService: ScopusService) {}

  async execute(searchDto: SearchScopusDto) {
    console.log('[SEARCH SCOPUS USE CASE] 🔍 Iniciando búsqueda en Scopus API...');
    console.log(
      '[SEARCH SCOPUS USE CASE] Parámetros - Query:',
      searchDto.query,
      'Limit:',
      searchDto.limit,
      'Start:',
      searchDto.start,
    );

    const results = await this.scopusService.searchArticles(
      searchDto.query,
      searchDto.limit,
      searchDto.start,
    );

    const entries = results['search-results']?.entry || [];
    const totalResults = parseInt(results['search-results']?.['opensearch:totalResults'] || '0');
    const startIndex = parseInt(results['search-results']?.['opensearch:startIndex'] || '0');
    const itemsPerPage = parseInt(results['search-results']?.['opensearch:itemsPerPage'] || '0');

    console.log('[SEARCH SCOPUS USE CASE] ✅ Respuesta recibida de Scopus');
    console.log('[SEARCH SCOPUS USE CASE] Total de resultados disponibles:', totalResults);
    console.log('[SEARCH SCOPUS USE CASE] Artículos en esta página:', entries.length);

    // Si no hay resultados, retornar estructura vacía
    if (totalResults === 0 || entries.length === 0) {
      console.log('[SEARCH SCOPUS USE CASE] ⚠️ No se encontraron resultados para la búsqueda');
      return {
        totalResults: 0,
        startIndex: 0,
        itemsPerPage: searchDto.limit || 25,
        entries: [],
      };
    }

    return {
      totalResults,
      startIndex,
      itemsPerPage,
      entries: entries.map((entry) => ({
        scopusId: entry.eid, // EID es el identificador único en Scopus
        title: entry['dc:title'],
        abstract: '', // No disponible en búsqueda, solo en detalles
        publicationDate: entry['prism:coverDate'],
        sourceTitle: entry['prism:publicationName'] || '',
        citationCount: parseInt(entry['citedby-count'] || '0'),
        doi: entry['prism:doi'],
        openAccess: entry.openaccess === '1',
        authors:
          entry.author?.map((a) => ({
            fullName: `${a['given-name'] || ''} ${a.surname || ''}`.trim() || a.authname,
            firstName: a['given-name'],
            lastName: a.surname,
            scopusId: a.authid,
          })) || [],
        affiliations: entry.affiliation?.map((a) => a.affilname) || [],
        keywords: entry.authkeywords?.split('|').map((k) => k.trim()) || [],
        url: entry.link?.find((l) => l['@ref'] === 'scopus')?.['@href'],
      })),
    };
  }
}
