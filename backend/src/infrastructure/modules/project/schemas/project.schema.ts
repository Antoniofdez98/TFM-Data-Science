import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

/**
 * Schema de Mongoose para la colección de Proyectos
 *
 * Este schema define la estructura de documentos en la colección 'projects' de MongoDB.
 * Implementa un diseño NORMALIZADO usando referencias a la colección de autores.
 *
 * NORMALIZACIÓN:
 * - authorIds: ObjectId[] → REFERENCIAS a documentos en 'authors'
 * - NO almacena autores embedidos (evita duplicación)
 *
 * CONFIGURACIÓN:
 * - timestamps: true → Crea automáticamente createdAt y updatedAt
 * - collection: 'projects' → Nombre explícito de la colección
 */
@Schema({ timestamps: true, collection: 'projects' })
export class ProjectDocument extends Document {
  /**
   * ID único del artículo en Scopus (eid o doi)
   *
   * NOTA: NO tiene índice UNIQUE porque múltiples usuarios pueden importar
   * el mismo artículo. La unicidad se controla con el índice compuesto
   * (scopusId + createdBy)
   */
  @Prop({ required: true })
  scopusId: string;

  /** Título del artículo científico */
  @Prop({ required: true })
  title: string;

  /** Resumen/Abstract del artículo */
  @Prop({ required: true, type: String })
  abstract: string;

  /** Nombre de la revista o publicación */
  @Prop({ required: true })
  publicationName: string;

  /** Fecha de publicación */
  @Prop({ required: true })
  publicationDate: Date;

  /**
   * Array de referencias a autores (NORMALIZACIÓN)
   *
   * IMPORTANTE: NO almacena los autores completos, solo ObjectIds
   * que referencian a documentos en la colección 'authors'.
   *
   * Ventajas:
   * ✅ No hay duplicación de datos de autores
   * ✅ Autores compartidos entre proyectos se almacenan una sola vez
   * ✅ Actualizaciones de autores se reflejan en todos los proyectos
   *
   * ref: 'AuthorDocument' permite populate en consultas si es necesario
   */
  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'AuthorDocument' }], default: [] })
  authorIds: MongooseSchema.Types.ObjectId[];

  /** Palabras clave del artículo */
  @Prop({ type: [String], default: [] })
  keywords: string[];

  /** Afiliaciones institucionales mencionadas */
  @Prop({ type: [String], default: [] })
  affiliations: string[];

  /** Número de citas según Scopus */
  @Prop({ default: 0 })
  citationCount: number;

  /** DOI (Digital Object Identifier) */
  @Prop()
  doi?: string;

  /** URL del artículo en Scopus */
  @Prop()
  url?: string;

  /** Indica si es de acceso abierto */
  @Prop({ default: false })
  openAccess: boolean;

  /** Fecha de portada (formato string de Scopus) */
  @Prop()
  coverDate?: string;

  /** Volumen de la revista */
  @Prop()
  volume?: string;

  /** Identificador del número/issue */
  @Prop()
  issueIdentifier?: string;

  /** Rango de páginas (ej: "123-145") */
  @Prop()
  pageRange?: string;

  /** GUID del usuario que importó el proyecto (UUID) */
  @Prop()
  createdBy?: string;

  /** Fecha de creación del registro (auto-generada) */
  createdAt: Date;

  /** Fecha de última actualización (auto-actualizada) */
  updatedAt: Date;
}

export const ProjectSchema = SchemaFactory.createForClass(ProjectDocument);

// ===== ÍNDICES PARA OPTIMIZACIÓN DE BÚSQUEDAS =====

/**
 * Índice de búsqueda de texto completo
 * Permite buscar proyectos por título, abstract o keywords
 * Uso: db.projects.find({ $text: { $search: "machine learning" } })
 */
ProjectSchema.index({ title: 'text', abstract: 'text', keywords: 'text' });

/**
 * Índice en authorIds
 * Acelera búsquedas de proyectos por autor específico
 * Uso: db.projects.find({ authorIds: ObjectId("...") })
 */
ProjectSchema.index({ authorIds: 1 });

/**
 * Índice en keywords
 * Acelera búsquedas por palabra clave específica
 */
ProjectSchema.index({ keywords: 1 });

/**
 * Índice en publicationDate (descendente)
 * Acelera listados ordenados por fecha (más recientes primero)
 * El -1 indica orden descendente
 */
ProjectSchema.index({ publicationDate: -1 });

/**
 * Índice compuesto ÚNICO en (scopusId + createdBy)
 *
 * Permite que múltiples usuarios importen el mismo artículo,
 * pero evita que UN MISMO usuario importe el mismo artículo dos veces.
 *
 * Casos:
 * ✅ Usuario A importa artículo X → OK
 * ✅ Usuario B importa artículo X → OK (artículo duplicado, diferente usuario)
 * ❌ Usuario A importa artículo X de nuevo → ERROR (duplicado para ese usuario)
 */
ProjectSchema.index({ scopusId: 1, createdBy: 1 }, { unique: true });
