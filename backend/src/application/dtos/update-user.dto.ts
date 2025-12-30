import { IsEnum, IsOptional, IsString } from 'class-validator';
import { UserRole } from '@domain/value-objects/user-role.vo';

export class UpdateUserDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEnum(UserRole)
  @IsOptional()
  role?: UserRole;

  @IsString()
  @IsOptional()
  institution?: string;

  @IsString()
  @IsOptional()
  bio?: string;
}
