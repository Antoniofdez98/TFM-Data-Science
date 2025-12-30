export enum UserRole {
  ADMIN = 'ADMIN',
  RESEARCHER = 'RESEARCHER',
  COLLABORATOR = 'COLLABORATOR',
}

export class UserRoleVO {
  private readonly value: UserRole;

  constructor(role: UserRole) {
    this.validate(role);
    this.value = role;
  }

  private validate(role: UserRole): void {
    if (!Object.values(UserRole).includes(role)) {
      throw new Error(`Invalid user role: ${role}`);
    }
  }

  getValue(): UserRole {
    return this.value;
  }

  equals(other: UserRoleVO): boolean {
    return this.value === other.value;
  }

  isAdmin(): boolean {
    return this.value === UserRole.ADMIN;
  }

  isResearcher(): boolean {
    return this.value === UserRole.RESEARCHER;
  }

  isCollaborator(): boolean {
    return this.value === UserRole.COLLABORATOR;
  }
}
