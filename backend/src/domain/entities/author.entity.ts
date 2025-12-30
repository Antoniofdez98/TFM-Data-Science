/**
 * Entidad de Dominio: Author (Autor Científico)
 *
 * Representa a un autor científico en el sistema. Esta entidad sigue el patrón
 * de arquitectura hexagonal, siendo independiente de la infraestructura (MongoDB).
 *
 * Características principales:
 * - Inmutable: Todos los campos son readonly para garantizar la integridad de datos
 * - Normalizada: Cada autor se almacena una sola vez en la BD por su scopusAuthorId
 * - Reutilizable: Múltiples proyectos pueden referenciar al mismo autor
 * - Contador automático: publicationCount se incrementa con cada proyecto importado
 */
export class Author {
  constructor(
    /** ID único del autor en MongoDB (ObjectId convertido a string) */
    public readonly id: string,

    /** ID único del autor en Scopus API (@auid). Usado para evitar duplicados */
    public readonly scopusAuthorId: string,

    /** Nombre indexado del autor tal como aparece en Scopus (ej: "Smith, J.") */
    public readonly indexedName: string,

    /** Nombre completo del autor (nombre + apellido) */
    public readonly fullName: string,

    /** Nombre de pila del autor (opcional) */
    public readonly givenName?: string,

    /** Apellido del autor (opcional) */
    public readonly surname?: string,

    /** Array de IDs de afiliaciones institucionales del autor */
    public readonly affiliationIds: string[] = [],

    /** Número de publicaciones del autor registradas en el sistema */
    public readonly publicationCount: number = 0,

    /** Fecha de creación del registro */
    public readonly createdAt: Date = new Date(),

    /** Fecha de última actualización del registro */
    public readonly updatedAt: Date = new Date(),
  ) {}

  /**
   * Método Factory para crear un nuevo autor
   *
   * Este método es la forma recomendada de crear instancias de Author,
   * ya que inicializa valores por defecto y garantiza la consistencia.
   *
   * @param id - ID de MongoDB (generalmente vacío '' al crear, MongoDB lo asigna)
   * @param scopusAuthorId - ID único del autor en Scopus
   * @param indexedName - Nombre indexado en Scopus
   * @param fullName - Nombre completo del autor
   * @param givenName - Nombre de pila (opcional)
   * @param surname - Apellido (opcional)
   * @param affiliationIds - IDs de afiliaciones (opcional)
   * @returns Nueva instancia de Author con publicationCount = 0
   */
  static create(
    id: string,
    scopusAuthorId: string,
    indexedName: string,
    fullName: string,
    givenName?: string,
    surname?: string,
    affiliationIds?: string[],
  ): Author {
    return new Author(
      id,
      scopusAuthorId,
      indexedName,
      fullName,
      givenName,
      surname,
      affiliationIds || [],
      0, // publicationCount inicial = 0
    );
  }

  /**
   * Incrementa el contador de publicaciones del autor
   *
   * Dado que las entidades son inmutables, este método retorna una NUEVA
   * instancia de Author con el contador incrementado en 1.
   *
   * Se llama automáticamente cada vez que se importa un proyecto que
   * incluye a este autor.
   *
   * @returns Nueva instancia de Author con publicationCount + 1
   */
  incrementPublicationCount(): Author {
    return new Author(
      this.id,
      this.scopusAuthorId,
      this.indexedName,
      this.fullName,
      this.givenName,
      this.surname,
      this.affiliationIds,
      this.publicationCount + 1, // Incrementar contador
      this.createdAt,
      this.updatedAt,
    );
  }
}
