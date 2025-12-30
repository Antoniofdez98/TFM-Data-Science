import { Email } from '../value-objects/email.vo';
import { Password } from '../value-objects/password.vo';
import { UserRole } from '../value-objects/user-role.vo';

export class User {
  constructor(
    public readonly id: number,
    public readonly guid: string,
    public readonly email: Email,
    public readonly password: Password,
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly role: UserRole,
    public readonly institution?: string,
    public readonly bio?: string,
    public readonly isActive: boolean = true,
    public readonly emailVerified: boolean = false,
    public readonly createdAt: Date = new Date(),
    public readonly updatedAt: Date = new Date(),
  ) {}

  static create(
    id: number,
    guid: string,
    email: Email,
    password: Password,
    firstName: string,
    lastName: string,
    role: UserRole,
    institution?: string,
    bio?: string,
  ): User {
    return new User(id, guid, email, password, firstName, lastName, role, institution, bio);
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  canManageUsers(): boolean {
    return this.role === UserRole.ADMIN;
  }

  canCreateProjects(): boolean {
    return this.role === UserRole.ADMIN || this.role === UserRole.RESEARCHER;
  }
}
