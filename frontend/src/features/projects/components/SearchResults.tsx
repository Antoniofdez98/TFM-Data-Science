import { ScopusSearchEntry } from '@/types/project';

interface SearchResultsProps {
  results: ScopusSearchEntry[];
  importingIds: Set<string>;
  importedIds: Set<string>;
  onImport: (scopusId: string) => void;
}

export default function SearchResults({ results, importingIds, importedIds, onImport }: SearchResultsProps) {
  return (
    <div className="space-y-6">
      {results.map((entry) => (
        <div key={entry.scopusId} className="bg-white shadow-md rounded-xl p-6 hover:shadow-lg transition border border-gray-100">
          <div className="flex justify-between items-start gap-4">
            <div className="flex-1">
              {/* Título */}
              <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight hover:text-blue-600 transition">
                {entry.title}
              </h3>

              {/* Autores */}
              {entry.authors && entry.authors.length > 0 && (
                <p className="text-sm text-gray-600 mb-2">
                  <span className="font-medium">Autores:</span>{' '}
                  {entry.authors.map((a) => a.fullName).join(', ')}
                </p>
              )}

              {/* Publicación */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                <span>
                  <span className="font-medium">Publicado en:</span> {entry.sourceTitle}
                </span>
                <span>
                  <span className="font-medium">Fecha:</span>{' '}
                  {entry.publicationDate ? new Date(entry.publicationDate).toLocaleDateString('es-ES') : 'N/A'}
                </span>
                <span>
                  <span className="font-medium">Citaciones:</span> {entry.citationCount}
                </span>
              </div>

              {/* Keywords */}
              {entry.keywords && entry.keywords.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {entry.keywords.map((keyword, idx) => (
                    <span
                      key={idx}
                      className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              )}

              {/* Badges */}
              <div className="flex gap-2 mb-3">
                {entry.openAccess && (
                  <span className="inline-block bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
                    Open Access
                  </span>
                )}
                {entry.doi && (
                  <span className="inline-block bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                    DOI: {entry.doi}
                  </span>
                )}
              </div>

              {/* Enlaces */}
              <div className="flex gap-4 text-sm">
                {entry.url && (
                  <a
                    href={entry.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Ver en Scopus →
                  </a>
                )}
                {entry.doi && (
                  <a
                    href={`https://doi.org/${entry.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Ver DOI →
                  </a>
                )}
              </div>
            </div>

            {/* Botón de importar */}
            <div className="flex flex-col gap-2">
              {importedIds.has(entry.scopusId) ? (
                <div className="px-4 py-2 bg-green-100 text-green-700 text-sm rounded-md font-medium whitespace-nowrap flex items-center gap-2">
                  <span>✓</span> Importado
                </div>
              ) : (
                <button
                  onClick={() => onImport(entry.scopusId)}
                  disabled={importingIds.has(entry.scopusId)}
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed whitespace-nowrap transition"
                >
                  {importingIds.has(entry.scopusId) ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin">⟳</span>
                      Importando...
                    </span>
                  ) : (
                    '+ Importar'
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
