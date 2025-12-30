'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { projectService } from '@/services/project.service';
import { Project } from '@/types/project';

interface Stats {
  totalProjects: number;
  totalAuthors: number;
  totalCitations: number;
  recentProjects: number;
}

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalProjects: 0,
    totalAuthors: 0,
    totalCitations: 0,
    recentProjects: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPublicData();
  }, []);

  const loadPublicData = async () => {
    try {
      setLoading(true);
      // Cargar proyectos públicos
      const publicProjects = await projectService.getPublicProjects(100, 0);
      setProjects(publicProjects);

      // Calcular estadísticas
      const uniqueAuthors = new Set<string>();
      let totalCitations = 0;
      let recentCount = 0;
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

      publicProjects.forEach((project) => {
        // Contar autores únicos
        project.authors?.forEach((author) => {
          uniqueAuthors.add(author.authId);
        });
        
        // Sumar citaciones
        totalCitations += project.citationCount || 0;
        
        // Contar proyectos recientes
        if (new Date(project.publicationDate) > oneYearAgo) {
          recentCount++;
        }
      });

      setStats({
        totalProjects: publicProjects.length,
        totalAuthors: uniqueAuthors.size,
        totalCitations,
        recentProjects: recentCount,
      });
    } catch (error) {
      console.error('Error cargando datos públicos:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Plataforma de{' '}
              <span className="text-blue-600">Investigación Científica</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              Explora miles de proyectos de investigación de las principales áreas científicas.
              Descubre artículos, colabora con investigadores y mantente actualizado.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/register"
                className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-lg text-center"
              >
                Comenzar ahora
              </Link>
              <Link
                href="/browse"
                className="px-8 py-4 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:border-blue-600 hover:text-blue-600 transition font-semibold text-lg text-center"
              >
                Explorar proyectos
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="text-center text-white">
              <p className="text-lg">Cargando estadísticas...</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {stats.totalProjects}+
                </div>
                <div className="text-blue-100 text-sm md:text-base">Proyectos de Investigación</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {stats.totalAuthors}+
                </div>
                <div className="text-blue-100 text-sm md:text-base">Autores Científicos</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {stats.totalCitations}+
                </div>
                <div className="text-blue-100 text-sm md:text-base">Citaciones Totales</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {stats.recentProjects}
                </div>
                <div className="text-blue-100 text-sm md:text-base">Proyectos Recientes</div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ¿Por qué elegirnos?
            </h2>
            <p className="text-xl text-gray-600">
              Herramientas diseñadas para impulsar la investigación científica
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="p-8 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <svg
                  className="w-6 h-6 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Gestión de Proyectos
              </h3>
              <p className="text-gray-600">
                Administra todos tus proyectos de investigación desde una plataforma
                centralizada con seguimiento en tiempo real.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-8 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <svg
                  className="w-6 h-6 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Gestión Personal
              </h3>
              <p className="text-gray-600">
                Guarda y organiza tus proyectos favoritos. Crea colecciones
                personalizadas para tus áreas de interés.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-8 rounded-xl border border-gray-200 hover:shadow-lg transition">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <svg
                  className="w-6 h-6 text-purple-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                Estadísticas y Análisis
              </h3>
              <p className="text-gray-600">
                Visualiza métricas de citaciones, tendencias de investigación
                y análisis de impacto científico.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Projects Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Proyectos Destacados
            </h2>
            <p className="text-xl text-gray-600">
              Descubre los proyectos de investigación más recientes
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="mt-4 text-gray-600">Cargando proyectos...</p>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {projects.slice(0, 6).map((project) => (
                  <div
                    key={project.id}
                    className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">
                        {project.keywords?.[0] || 'Research'}
                      </span>
                      {project.openAccess && (
                        <span className="text-xs text-green-600 font-medium">Open Access</span>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                      {project.title}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {project.abstract}
                    </p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>{project.authors?.length || 0} autores</span>
                      <span>{project.citationCount || 0} citas</span>
                    </div>
                    
                    <div className="mt-4 text-xs text-gray-400">
                      {new Date(project.publicationDate).toLocaleDateString('es-ES', {
                        year: 'numeric',
                        month: 'long',
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <div className="text-center">
                <Link
                  href="/projects/search"
                  className="inline-block px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
                >
                  Ver todos los proyectos →
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Stats Section - Moved to bottom */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-5xl font-bold text-white mb-2">30+</div>
              <div className="text-blue-100">Áreas de Investigación</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-white mb-2">280+</div>
              <div className="text-blue-100">Proyectos Disponibles</div>
            </div>
            <div>
              <div className="text-5xl font-bold text-white mb-2">2024-2025</div>
              <div className="text-blue-100">Publicaciones Recientes</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            ¿Listo para impulsar tu investigación?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Únete a nuestra comunidad de investigadores y comienza a colaborar hoy mismo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register"
              className="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-lg"
            >
              Crear cuenta gratuita
            </Link>
            <Link
              href="/auth/login"
              className="px-8 py-4 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:border-blue-600 hover:text-blue-600 transition font-semibold text-lg"
            >
              Iniciar sesión
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
