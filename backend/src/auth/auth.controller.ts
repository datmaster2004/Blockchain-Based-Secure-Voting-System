import { Controller, Post, Body, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';

// Define an interface for the login DTO
interface LoginDto {
  username: string;
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  async login(@Body() body: LoginDto) {
    try {
      return await this.authService.login(body.username, body.password);
    } catch (error) {
      throw new BadRequestException(error.message);
    }
  }
}