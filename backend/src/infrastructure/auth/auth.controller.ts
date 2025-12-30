import { Controller, Post, Body, UseGuards, Request, Get } from '@nestjs/common';
import { LoginDto } from '@application/dtos/login.dto';
import { CreateUserDto } from '@application/dtos/create-user.dto';
import { LoginUserUseCase } from '@application/use-cases/login-user.use-case';
import { RegisterUserUseCase } from '@application/use-cases/register-user.use-case';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly registerUserUseCase: RegisterUserUseCase,
  ) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    console.log('\n[AUTH CONTROLLER] ========================================');
    console.log('[AUTH CONTROLLER] 📝 Registro de nuevo usuario iniciado');
    console.log('[AUTH CONTROLLER] Email:', createUserDto.email);
    console.log('[AUTH CONTROLLER] Nombre:', createUserDto.firstName, createUserDto.lastName);
    console.log('[AUTH CONTROLLER] ========================================\n');
    const result = await this.registerUserUseCase.execute(createUserDto);
    console.log('[AUTH CONTROLLER] ✅ Usuario registrado exitosamente con ID:', result.id);
    return result;
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    console.log('\n[AUTH CONTROLLER] ========================================');
    console.log('[AUTH CONTROLLER] 🔐 Inicio de sesión solicitado');
    console.log('[AUTH CONTROLLER] Email:', loginDto.email);
    console.log('[AUTH CONTROLLER] ========================================\n');
    const result = await this.loginUserUseCase.execute(loginDto);
    console.log('[AUTH CONTROLLER] ✅ Login exitoso para usuario:', loginDto.email);
    return result;
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  getProfile(@Request() req) {
    console.log('[AUTH CONTROLLER] 👤 Consulta de perfil para usuario:', req.user.email);
    return req.user;
  }
}
