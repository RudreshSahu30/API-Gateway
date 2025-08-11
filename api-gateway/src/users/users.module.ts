import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { HttpModule } from '@nestjs/axios';
import { AuthProxyController } from './auth.controller';

@Module({
  controllers: [UsersController, AuthProxyController],
  providers: [UsersService],
  imports: [HttpModule],
})
export class UsersModule {}
