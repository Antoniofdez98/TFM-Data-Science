import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CreateUserDto } from '@application/dtos/create-user.dto';
import { UpdateUserDto } from '@application/dtos/update-user.dto';
import { RegisterUserUseCase } from '@application/use-cases/register-user.use-case';
import { GetUserUseCase } from '@application/use-cases/get-user.use-case';
import { ListUsersUseCase } from '@application/use-cases/list-users.use-case';
import { UpdateUserUseCase } from '@application/use-cases/update-user.use-case';
import { DeleteUserUseCase } from '@application/use-cases/delete-user.use-case';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@Controller('users')
export class UserController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    console.log('[USER CONTROLLER] 📝 Creando nuevo usuario:', createUserDto.email);
    const result = await this.registerUserUseCase.execute(createUserDto);
    console.log('[USER CONTROLLER] ✅ Usuario creado con ID:', result.id);
    return result;
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll() {
    console.log('[USER CONTROLLER] 📋 Listando todos los usuarios');
    const result = await this.listUsersUseCase.execute();
    console.log('[USER CONTROLLER] ✅ Encontrados', result.length, 'usuarios');
    return result;
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id') id: string) {
    console.log('[USER CONTROLLER] 🔍 Buscando usuario con ID:', id);
    const result = await this.getUserUseCase.execute(+id);
    console.log('[USER CONTROLLER] ✅ Usuario encontrado:', result.email);
    return result;
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    console.log('[USER CONTROLLER] ✏️ Actualizando usuario con ID:', id);
    const result = await this.updateUserUseCase.execute(+id, updateUserDto);
    console.log('[USER CONTROLLER] ✅ Usuario actualizado exitosamente');
    return result;
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id') id: string) {
    console.log('[USER CONTROLLER] 🗑️ Eliminando usuario con ID:', id);
    await this.deleteUserUseCase.execute(+id);
    console.log('[USER CONTROLLER] ✅ Usuario eliminado exitosamente');
    return { message: 'User deleted successfully' };
  }
}
