import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

/**
 * Schema de Mongoose para la colección de Autores
 *
 * Este schema define la estructura de documentos en la colección 'authors' de MongoDB.
 * Implementa el patrón de normalización de base de datos para evitar duplicación.
 *
 * CARACTERÍSTICAS:
 * - timestamps: true → Crea automáticamente createdAt y updatedAt
 * - collection: 'authors' → Nombre explícito de la colección
 * - scopusAuthorId UNIQUE → Garantiza que cada autor de Scopus se guarda una sola vez
 */
@Schema({ timestamps: true, collection: 'authors' })
export class AuthorDocument extends Document {
  /**
   * ID único del autor en Scopus (@auid)
   * UNIQUE: Evita duplicados - clave de negocio para findOrCreate
   */
  @Prop({ required: true, unique: true })
  scopusAuthorId: string;

  /**
   * Nombre indexado del autor (ce:indexed-name de Scopus)
   * Formato típico: "Apellido, Inicial." (ej: "Smith, J.")
   */
  @Prop({ required: true })
  indexedName: string;

  /** Nombre de pila del autor (opcional) */
  @Prop()
  givenName?: string;

  /** Apellido del autor (opcional) */
  @Prop()
  surname?: string;

  /**
   * Nombre completo del autor
   * Generalmente: givenName + surname
   */
  @Prop({ required: true })
  fullName: string;

  /**
   * Array de IDs de afiliaciones institucionales
   * IDs de Scopus de las instituciones del autor
   */
  @Prop({ type: [String], default: [] })
  affiliationIds: string[];

  /**
   * Contador de publicaciones del autor en el sistema
   * Se incrementa automáticamente cada vez que se importa un proyecto
   * con este autor usando $inc en MongoDB (operación atómica)
   */
  @Prop({ default: 0 })
  publicationCount: number;

  /** Fecha de creación del registro (auto-generada por timestamps) */
  createdAt: Date;

  /** Fecha de última actualización (auto-actualizada por timestamps) */
  updatedAt: Date;
}

export const AuthorSchema = SchemaFactory.createForClass(AuthorDocument);

// ===== ÍNDICES PARA OPTIMIZACIÓN DE BÚSQUEDAS =====

/**
 * Índice de búsqueda de texto completo
 * Permite hacer búsquedas de texto en fullName e indexedName
 * Uso: db.authors.find({ $text: { $search: "John Smith" } })
 */
AuthorSchema.index({ fullName: 'text', indexedName: 'text' });

/**
 * Índice simple en fullName
 * Acelera búsquedas exactas y ordenamientos por nombre
 */
AuthorSchema.index({ fullName: 1 });

/**
 * Índice en scopusAuthorId
 * Acelera el método findByScopusAuthorId usado en findOrCreate
 * Aunque es UNIQUE (ya tiene índice), hacemos explícito para claridad
 */
AuthorSchema.index({ scopusAuthorId: 1 });
