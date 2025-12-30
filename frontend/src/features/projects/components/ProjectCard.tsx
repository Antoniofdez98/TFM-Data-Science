import { Project } from '@/types/project';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      {/* Título */}
      <h2 className="text-2xl font-semibold text-gray-900 mb-3">{project.title}</h2>

      {/* Metadatos principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 text-sm">
        <div>
          <span className="font-medium text-gray-700">Publicación:</span>
          <p className="text-gray-600">{project.publicationName}</p>
        </div>
        <div>
          <span className="font-medium text-gray-700">Fecha:</span>
          <p className="text-gray-600">
            {new Date(project.publicationDate).toLocaleDateString('es-ES')}
          </p>
        </div>
        <div>
          <span className="font-medium text-gray-700">Citaciones:</span>
          <p className="text-gray-600">{project.citationCount}</p>
        </div>
      </div>

      {/* Autores */}
      {project.authors && project.authors.length > 0 && (
        <div className="mb-4">
          <span className="font-medium text-gray-700 text-sm">Autores:</span>
          <p className="text-gray-600 text-sm mt-1">
            {project.authors.map((a) => a.fullName).join(', ')}
          </p>
        </div>
      )}

      {/* Abstract */}
      <div className="mb-4">
        <span className="font-medium text-gray-700 text-sm">Resumen:</span>
        <p className="text-gray-600 text-sm mt-1 line-clamp-3">{project.abstract}</p>
      </div>

      {/* Keywords */}
      {project.keywords && project.keywords.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {project.keywords.map((keyword, idx) => (
            <span
              key={idx}
              className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
            >
              {keyword}
            </span>
          ))}
        </div>
      )}

      {/* Badges e información adicional */}
      <div className="flex flex-wrap gap-3 mb-4">
        {project.openAccess && (
          <span className="inline-block bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded">
            Open Access
          </span>
        )}
        {project.volume && (
          <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
            Vol. {project.volume}
            {project.issueIdentifier && `, No. ${project.issueIdentifier}`}
          </span>
        )}
        {project.pageRange && (
          <span className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded">
            pp. {project.pageRange}
          </span>
        )}
      </div>

      {/* Enlaces */}
      <div className="flex gap-4 text-sm border-t pt-4">
        {project.url && (
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Ver en Scopus →
          </a>
        )}
        {project.doi && (
          <a
            href={`https://doi.org/${project.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:text-blue-800 font-medium"
          >
            Ver DOI →
          </a>
        )}
      </div>

      {/* Footer con metadata */}
      <div className="mt-4 pt-4 border-t text-xs text-gray-500">
        <div className="flex justify-between">
          <span>Scopus ID: {project.scopusId}</span>
          <span>Importado: {new Date(project.createdAt).toLocaleDateString('es-ES')}</span>
        </div>
      </div>
    </div>
  );
}
