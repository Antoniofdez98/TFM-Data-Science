import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Generated,
  BeforeInsert,
} from 'typeorm';
import { UserRole } from '@domain/value-objects/user-role.vo';
import { v4 as uuidv4 } from 'uuid';

@Entity('users')
export class UserTypeOrmEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 36 })
  @Generated('uuid')
  guid: string;

  @BeforeInsert()
  generateGuid() {
    if (!this.guid) {
      this.guid = uuidv4();
    }
  }

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.RESEARCHER,
  })
  role: UserRole;

  @Column({ nullable: true })
  institution: string;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: false })
  emailVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
