import { Body, Controller, Get, Post } from '@nestjs/common';
import { Public } from '../common/decorators/auth.decorator';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { UsersService } from './users.service';

// not in use for now.
@Controller('authtest')
export class AuthProxyController {
  constructor(private userService: UsersService) {}

  @Public() // This route doesn't require authentication
  @Post('/register')
  async registerUser(@Body() body: RegisterDto) {
    return await this.userService.createUser(body);
  }

  @Public() // This route doesn't require authentication
  @Post('/login')
  async login(@Body() body: LoginDto) {
    return await this.userService.login(body);
  }

  @Public() // This route doesn't require authentication
  @Get('/logout')
  async logout(@Body() body: RegisterDto) {
    return await this.userService.createUser(body);
  }
}
