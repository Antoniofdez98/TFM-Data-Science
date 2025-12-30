import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserRepository } from '@domain/repositories/user.repository.interface';
import { User } from '@domain/entities/user.entity';
import { Email } from '@domain/value-objects/email.vo';
import { Password } from '@domain/value-objects/password.vo';
import { UserTypeOrmEntity } from '../modules/user/entities/user.typeorm.entity';

@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserTypeOrmEntity)
    private readonly repository: Repository<UserTypeOrmEntity>,
  ) {}

  async findById(id: number): Promise<User | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.toDomain(entity) : null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    console.log('[USER REPOSITORY] 🔍 Buscando usuario por email:', email.getValue());
    const entity = await this.repository.findOne({ where: { email: email.getValue() } });
    if (entity) {
      console.log('[USER REPOSITORY] ✅ Usuario encontrado - ID:', entity.id, 'GUID:', entity.guid);
    } else {
      console.log('[USER REPOSITORY] ℹ️ Usuario no encontrado');
    }
    return entity ? this.toDomain(entity) : null;
  }

  async findAll(): Promise<User[]> {
    console.log('[USER REPOSITORY] 📋 Consultando todos los usuarios');
    const entities = await this.repository.find();
    console.log('[USER REPOSITORY] ✅ Usuarios encontrados:', entities.length);
    return entities.map((entity) => this.toDomain(entity));
  }

  async save(user: User): Promise<User> {
    console.log('[USER REPOSITORY] 💾 Guardando usuario:', user.email.getValue());
    const entity = this.toEntity(user);
    const saved = await this.repository.save(entity);
    console.log('[USER REPOSITORY] ✅ Usuario guardado - ID:', saved.id, 'GUID:', saved.guid);
    return this.toDomain(saved);
  }

  async update(id: number, userData: Partial<User>): Promise<User> {
    await this.repository.update(id, userData as any);
    const updated = await this.repository.findOne({ where: { id } });
    return this.toDomain(updated!);
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const count = await this.repository.count({ where: { email: email.getValue() } });
    return count > 0;
  }

  private toDomain(entity: UserTypeOrmEntity): User {
    return new User(
      entity.id,
      entity.guid,
      new Email(entity.email),
      Password.fromHash(entity.password),
      entity.firstName,
      entity.lastName,
      entity.role,
      entity.institution,
      entity.bio,
      entity.isActive,
      entity.emailVerified,
      entity.createdAt,
      entity.updatedAt,
    );
  }

  private toEntity(user: User): UserTypeOrmEntity {
    const entity = new UserTypeOrmEntity();
    entity.id = user.id;
    entity.guid = user.guid;
    entity.email = user.email.getValue();
    entity.password = user.password.getValue();
    entity.firstName = user.firstName;
    entity.lastName = user.lastName;
    entity.role = user.role;
    entity.institution = user.institution;
    entity.bio = user.bio;
    entity.isActive = user.isActive;
    entity.emailVerified = user.emailVerified;
    return entity;
  }
}
