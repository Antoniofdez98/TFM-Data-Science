import { UserRole } from '@domain/value-objects/user-role.vo';

export class UserResponseDto {
  id: number;
  guid: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  institution?: string;
  bio?: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: Partial<UserResponseDto>) {
    Object.assign(this, data);
  }
}
