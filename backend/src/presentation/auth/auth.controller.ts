import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../../application/auth/auth.service';
import { UsuarioAtual } from './current-user.decorator';
import { LoginDto } from './dto/login.dto';
import type { UsuarioAutenticado } from './jwt-payload';
import { Public } from './public.decorator';

@ApiTags('auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  /** Login administrativo (RF001/UC001). Rota pública. */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.senha);
  }

  /** Dados do usuário autenticado (sessão atual). */
  @ApiBearerAuth()
  @Get('me')
  me(@UsuarioAtual() usuario: UsuarioAutenticado): UsuarioAutenticado {
    return usuario;
  }
}
