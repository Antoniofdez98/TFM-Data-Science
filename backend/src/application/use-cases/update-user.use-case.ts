import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { IUserRepository } from '@domain/repositories/user.repository.interface';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { UserResponseDto } from '../dtos/user-response.dto';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
  ) {}

  async execute(id: number, updateUserDto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.userRepository.update(id, updateUserDto as any);

    return new UserResponseDto({
      id: updatedUser.id,
      guid: updatedUser.guid,
      email: updatedUser.email.getValue(),
      firstName: updatedUser.firstName,
      lastName: updatedUser.lastName,
      fullName: updatedUser.getFullName(),
      role: updatedUser.role,
      institution: updatedUser.institution,
      bio: updatedUser.bio,
      isActive: updatedUser.isActive,
      emailVerified: updatedUser.emailVerified,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    });
  }
}
