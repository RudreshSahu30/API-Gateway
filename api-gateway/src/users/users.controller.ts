import { Controller, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthUser } from 'src/common/decorators/auth.decorator';
import { IAuthUserPayload } from 'src/common/interface/request.interfacce';

// not in use for now.
@Controller('userstest')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  async getUsers(@AuthUser() authUserPayload: IAuthUserPayload) {
    return this.usersService.getAllUsers(authUserPayload);
  }
}
