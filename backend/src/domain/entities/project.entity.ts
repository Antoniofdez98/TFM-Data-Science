/**
 * Interface para representar autores en respuestas (DTO)
 * Esta no es la entidad de dominio Author, sino un tipo simplificado para DTOs
 */
export interface Author {
  authId?: string; // Scopus Author ID
  authName: string; // Nombre indexado
  fullName: string; // Nombre completo
}

/**
 * Entidad de Dominio: Project (Proyecto de Investigación)
 *
 * Representa un artículo científico importado desde Scopus.
 * Esta entidad usa el patrón de normalización de base de datos:
 * - Los autores NO se almacenan embedidos en el proyecto
 * - En su lugar, se usan referencias (authorIds) a la colección de autores
 *
 * Ventajas de este diseño:
 * ✅ No hay duplicación de datos de autores
 * ✅ Autores compartidos entre proyectos se almacenan una sola vez
 * ✅ Búsquedas y actualizaciones de autores más eficientes
 * ✅ Contador de publicaciones por autor más preciso
 */
export class Project {
  constructor(
    /** ID único del proyecto en MongoDB (ObjectId convertido a string) */
    public readonly id: string,

    /** ID único del artículo en Scopus (eid o doi). Usado para evitar duplicados */
    public readonly scopusId: string,

    /** Título del artículo científico */
    public readonly title: string,

    /** Resumen/Abstract del artículo */
    public readonly abstract: string,

    /** Nombre de la revista o publicación donde apareció */
    public readonly publicationName: string,

    /** Fecha de publicación del artículo */
    public readonly publicationDate: Date,

    /**
     * Array de IDs que referencian a documentos en la colección 'authors'
     * Patrón de normalización: en lugar de embedir autores, usamos referencias
     */
    public readonly authorIds: string[],

    /** Palabras clave del artículo (keywords) */
    public readonly keywords: string[],

    /** Afiliaciones institucionales mencionadas en el artículo */
    public readonly affiliations: string[],

    /** Número de citas que tiene el artículo según Scopus */
    public readonly citationCount: number,

    /** DOI (Digital Object Identifier) del artículo */
    public readonly doi?: string,

    /** URL del artículo en Scopus */
    public readonly url?: string,

    /** Indica si el artículo es de acceso abierto (Open Access) */
    public readonly openAccess: boolean = false,

    /** Fecha de portada de la publicación (formato string de Scopus) */
    public readonly coverDate?: string,

    /** Volumen de la revista */
    public readonly volume?: string,

    /** Identificador del número/issue de la revista */
    public readonly issueIdentifier?: string,

    /** Rango de páginas del artículo (ej: "123-145") */
    public readonly pageRange?: string,

    /** GUID del usuario que importó este proyecto (opcional) */
    public readonly createdBy?: string,

    /** Fecha de creación del registro en nuestra BD */
    public readonly createdAt: Date = new Date(),

    /** Fecha de última actualización del registro */
    public readonly updatedAt: Date = new Date(),
  ) {}

  /**
   * Método Factory para crear un nuevo proyecto
   *
   * Es la forma recomendada de crear instancias de Project. Acepta todos
   * los datos del proyecto y crea una instancia inmutable.
   *
   * @param id - ID de MongoDB (generalmente '' al crear, MongoDB lo asigna)
   * @param scopusId - ID único en Scopus (eid o doi)
   * @param title - Título del artículo
   * @param abstract - Resumen del artículo
   * @param publicationName - Nombre de la revista/publicación
   * @param publicationDate - Fecha de publicación
   * @param authorIds - Array de IDs de autores (referencias a colección authors)
   * @param keywords - Palabras clave del artículo
   * @param affiliations - Afiliaciones institucionales
   * @param citationCount - Número de citas
   * @param doi - Digital Object Identifier (opcional)
   * @param url - URL en Scopus (opcional)
   * @param openAccess - Si es de acceso abierto (opcional)
   * @param coverDate - Fecha de portada (opcional)
   * @param volume - Volumen de la revista (opcional)
   * @param issueIdentifier - Número de issue (opcional)
   * @param pageRange - Rango de páginas (opcional)
   * @param createdBy - GUID del usuario que importa (opcional)
   * @returns Nueva instancia de Project
   */
  static create(
    id: string,
    scopusId: string,
    title: string,
    abstract: string,
    publicationName: string,
    publicationDate: Date,
    authorIds: string[],
    keywords: string[],
    affiliations: string[],
    citationCount: number,
    doi?: string,
    url?: string,
    openAccess?: boolean,
    coverDate?: string,
    volume?: string,
    issueIdentifier?: string,
    pageRange?: string,
    createdBy?: string,
  ): Project {
    return new Project(
      id,
      scopusId,
      title,
      abstract,
      publicationName,
      publicationDate,
      authorIds,
      keywords,
      affiliations,
      citationCount,
      doi,
      url,
      openAccess,
      coverDate,
      volume,
      issueIdentifier,
      pageRange,
      createdBy,
    );
  }

  /**
   * Verifica si el proyecto contiene una palabra clave específica
   *
   * Realiza una búsqueda case-insensitive parcial en el array de keywords.
   * Útil para filtrar proyectos por tema.
   *
   * @param keyword - Palabra clave a buscar
   * @returns true si alguna keyword contiene el término buscado
   * @example
   * project.hasKeyword('machine') // true si hay "machine learning"
   */
  hasKeyword(keyword: string): boolean {
    return this.keywords.some((k) => k.toLowerCase().includes(keyword.toLowerCase()));
  }

  /**
   * Verifica si el proyecto es de acceso abierto
   *
   * Método auxiliar que simplifica la verificación de acceso abierto.
   *
   * @returns true si el artículo es Open Access
   */
  isOpenAccess(): boolean {
    return this.openAccess;
  }
}

/**
 * Interface auxiliar para DTOs de autores
 * No confundir con la entidad Author del dominio
 */
export interface Author {
  authId?: string; // Scopus Author ID (@auid)
  authName: string; // Nombre indexado (ce:indexed-name)
  fullName: string; // Nombre completo
  affiliation?: string; // Afiliación (opcional)
}
