import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IUserRepository } from '@domain/repositories/user.repository.interface';
import { Email } from '@domain/value-objects/email.vo';
import { LoginDto } from '../dtos/login.dto';

@Injectable()
export class LoginUserUseCase {
  constructor(
    @Inject(IUserRepository)
    private readonly userRepository: IUserRepository,
    private readonly jwtService: JwtService,
  ) {}

  async execute(loginDto: LoginDto): Promise<{ accessToken: string; user: any }> {
    console.log('[LOGIN USE CASE] 🔍 Buscando usuario:', loginDto.email);
    const email = new Email(loginDto.email);

    // Find user
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      console.log('[LOGIN USE CASE] ❌ Usuario no encontrado');
      throw new UnauthorizedException('Invalid credentials');
    }
    console.log('[LOGIN USE CASE] ✅ Usuario encontrado - ID:', user.id, 'GUID:', user.guid);

    // Verify password
    console.log('[LOGIN USE CASE] 🔐 Verificando contraseña...');
    const isPasswordValid = await user.password.compare(loginDto.password);
    if (!isPasswordValid) {
      console.log('[LOGIN USE CASE] ❌ Contraseña incorrecta');
      throw new UnauthorizedException('Invalid credentials');
    }
    console.log('[LOGIN USE CASE] ✅ Contraseña válida');

    // Check if user is active
    if (!user.isActive) {
      console.log('[LOGIN USE CASE] ❌ Cuenta de usuario inactiva');
      throw new UnauthorizedException('User account is not active');
    }

    // Generate JWT token (usar GUID por seguridad, no ID autoincremental)
    console.log('[LOGIN USE CASE] 🎫 Generando token JWT...');
    const payload = {
      sub: user.guid,
      email: user.email.getValue(),
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);
    console.log('[LOGIN USE CASE] ✅ Token JWT generado exitosamente');

    return {
      accessToken,
      user: {
        id: user.id,
        guid: user.guid,
        email: user.email.getValue(),
        firstName: user.firstName,
        lastName: user.lastName,
        fullName: user.getFullName(),
        role: user.role,
        institution: user.institution,
        bio: user.bio,
      },
    };
  }
}
