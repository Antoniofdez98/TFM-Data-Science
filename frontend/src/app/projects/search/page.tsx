'use client';

import { useState } from 'react';
import { projectService } from '@/services/project.service';
import { ScopusSearchEntry } from '@/types/project';
import SearchResults from '@/features/projects/components/SearchResults';
import { useAuth } from '@/shared/contexts/AuthContext';

export default function SearchScopusPage() {
  const { isAuthenticated } = useAuth();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ScopusSearchEntry[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [importingIds, setImportingIds] = useState<Set<string>>(new Set());
  const [importedIds, setImportedIds] = useState<Set<string>>(new Set());
  const [showExamples, setShowExamples] = useState(false);
  const itemsPerPage = 25;

  const handleSearch = async (page: number = 1) => {
    if (!query.trim()) {
      setError('Por favor ingresa un término de búsqueda');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const start = (page - 1) * itemsPerPage;
      const data = await projectService.searchScopus(query, itemsPerPage, start);
      
      // Asegurar que entries existe y es un array
      const entries = Array.isArray(data.entries) ? data.entries : [];
      
      setResults(entries);
      setTotalResults(data.totalResults || 0);
      setCurrentPage(page);
      
      // Log para debugging
      console.log(`Búsqueda completada: ${entries.length} resultados de ${data.totalResults || 0} totales`);
    } catch (err: any) {
      console.error('Error en búsqueda:', err);
      setError(err.message || 'Error al buscar en Scopus. Por favor intenta de nuevo.');
      setResults([]);
      setTotalResults(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImport = async (scopusId: string) => {
    setImportingIds((prev) => new Set(prev).add(scopusId));
    setError('');
    setSuccessMessage('');
    try {
      await projectService.importFromScopus(scopusId);
      setImportedIds((prev) => new Set(prev).add(scopusId));
      setSuccessMessage('¡Proyecto importado exitosamente! Puedes verlo en "Mis Proyectos"');
      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err: any) {
      setError(err.message || 'Error al importar el proyecto');
    } finally {
      setImportingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(scopusId);
        return newSet;
      });
    }
  };

  const totalPages = Math.ceil(totalResults / itemsPerPage);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                🔍 Buscar Proyectos en Scopus
              </h1>
              <p className="text-lg text-gray-600">
                Descubre millones de artículos científicos de la base de datos más completa del mundo
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <a
              href="/browse"
              className="text-blue-600 hover:text-blue-700 font-medium text-sm"
            >
              ← Ver proyectos guardados
            </a>
            {isAuthenticated && (
              <a
                href="/projects"
                className="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                Mis proyectos →
              </a>
            )}
          </div>
        </div>

        {/* Barra de búsqueda */}
        <div className="bg-white shadow-lg rounded-xl p-6 mb-6 border border-gray-200">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch(1)}
                placeholder="Buscar por título, autor, palabra clave..."
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>
            <button
              onClick={() => handleSearch(1)}
              disabled={isLoading}
              className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed font-semibold transition"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⟳</span>
                  Buscando...
                </span>
              ) : (
                'Buscar'
              )}
            </button>
          </div>

          <div className="mt-4">
            <button
              onClick={() => setShowExamples(!showExamples)}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              {showExamples ? '▼' : '▶'} Ver ejemplos de búsqueda
            </button>
            
            {showExamples && (
              <div className="mt-3 p-4 bg-blue-50 rounded-lg text-sm">
                <p className="font-semibold text-gray-700 mb-3">Sintaxis de búsqueda avanzada:</p>
                <div className="grid md:grid-cols-2 gap-3">
                  <div>
                    <p className="text-gray-600 mb-1">• Texto libre:</p>
                    <code className="block bg-white px-3 py-2 rounded border border-blue-200">artificial intelligence</code>
                  </div>
                  <div>
                    <p className="text-gray-600 mb-1">• Por autor:</p>
                    <code className="block bg-white px-3 py-2 rounded border border-blue-200">AUTHOR-NAME(Smith)</code>
                  </div>
                  <div>
                    <p className="text-gray-600 mb-1">• Por palabra clave:</p>
                    <code className="block bg-white px-3 py-2 rounded border border-blue-200">KEY(machine learning)</code>
                  </div>
                  <div>
                    <p className="text-gray-600 mb-1">• Por afiliación:</p>
                    <code className="block bg-white px-3 py-2 rounded border border-blue-200">AFFIL(Stanford)</code>
                  </div>
                  <div>
                    <p className="text-gray-600 mb-1">• Por título:</p>
                    <code className="block bg-white px-3 py-2 rounded border border-blue-200">TITLE(climate change)</code>
                  </div>
                  <div>
                    <p className="text-gray-600 mb-1">• Por revista:</p>
                    <code className="block bg-white px-3 py-2 rounded border border-blue-200">SRCTITLE(Nature)</code>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-blue-200">
                  <p className="text-gray-600 text-xs">💡 <strong>Tip:</strong> Combina términos con AND, OR, NOT para búsquedas más precisas</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Mensajes */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 mb-6 flex items-start gap-3">
            <span className="text-red-500 text-xl">⚠️</span>
            <div>
              <p className="font-semibold text-red-800">Error</p>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError('')}
              className="ml-auto text-red-500 hover:text-red-700"
            >
              ✕
            </button>
          </div>
        )}
        
        {successMessage && (
          <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-4 mb-6 flex items-start gap-3">
            <span className="text-green-500 text-xl">✓</span>
            <div>
              <p className="font-semibold text-green-800">Éxito</p>
              <p className="text-green-700 text-sm">{successMessage}</p>
            </div>
            <button
              onClick={() => setSuccessMessage('')}
              className="ml-auto text-green-500 hover:text-green-700"
            >
              ✕
            </button>
          </div>
        )}

        {/* Resultados */}
        {results.length > 0 && (
          <>
            <div className="mb-6 flex items-center justify-between bg-white rounded-lg p-4 shadow-sm">
              <div>
                <p className="text-sm text-gray-600">
                  Mostrando <span className="font-semibold text-gray-900">{(currentPage - 1) * itemsPerPage + 1}-{Math.min(currentPage * itemsPerPage, totalResults)}</span> de <span className="font-semibold text-gray-900">{totalResults.toLocaleString()}</span> resultados
                </p>
              </div>
              {importedIds.size > 0 && (
                <div className="text-sm text-green-600 font-medium">
                  ✓ {importedIds.size} proyecto{importedIds.size !== 1 ? 's' : ''} importado{importedIds.size !== 1 ? 's' : ''}
                </div>
              )}
            </div>

            <SearchResults
              results={results}
              importingIds={importingIds}
              importedIds={importedIds}
              onImport={handleImport}
            />

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="mt-6 flex justify-center gap-2">
                <button
                  onClick={() => handleSearch(currentPage - 1)}
                  disabled={currentPage === 1 || isLoading}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Anterior
                </button>
                <span className="px-4 py-2 text-gray-700">
                  Página {currentPage} de {totalPages}
                </span>
                <button
                  onClick={() => handleSearch(currentPage + 1)}
                  disabled={currentPage === totalPages || isLoading}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Siguiente
                </button>
              </div>
            )}
          </>
        )}

        {/* Sin resultados */}
        {!isLoading && results.length === 0 && query && !error && (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <svg
              className="w-20 h-20 text-gray-300 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No se encontraron resultados
            </h3>
            <p className="text-gray-600 mb-4">
              No hay proyectos que coincidan con tu búsqueda: <span className="font-medium">"{query}"</span>
            </p>
            <p className="text-sm text-gray-500">
              💡 Intenta con otros términos o utiliza la sintaxis avanzada de Scopus
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
