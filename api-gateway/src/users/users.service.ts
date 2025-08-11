import { HttpService } from '@nestjs/axios';
import { HttpException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom, lastValueFrom, map } from 'rxjs';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { IAuthUserPayload } from 'src/common/interface/request.interfacce';
import e from 'express';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  private readonly userServiceUrl: string | undefined;
  constructor(
    private httpService: HttpService,
    private configService: ConfigService,
  ) {
    this.userServiceUrl = this.configService.get<string>('app.userServiceUrl');
  }

  // auth Service functions

  async login(body: LoginDto) {
    try {
      const resp = await lastValueFrom(
        this.httpService
          .post(`${this.userServiceUrl}/auth/login`, body)
          .pipe(map((res) => res.data)),
      );
      return resp;
    } catch (error) {
      this.logger.debug('Error during user login:', error);

      if (error.response && error.response.status) {
        // Forward the status and message from the user service
        throw new HttpException(
          {
            message: error.response.data?.message || ['Login failed'],
            error: error.response.data?.error || 'Bad Request',
            statusCode: error.response.status,
          },
          error.response.status,
        );
      }
      throw new HttpException(
        error.response?.data?.message || 'Internal server error',
        500,
      );
    }
  }

  async createUser(body: RegisterDto) {
    const userServiceUrl = this.configService.get<string>('app.userServiceUrl');
    try {
      const resp = await lastValueFrom(
        this.httpService
          .post(`${userServiceUrl}/auth/register`, body)
          .pipe(map((res) => res.data)),
      );
      return resp;
    } catch (error) {
      this.logger.debug('Error during user registration:', error);

      if (error.response && error.response.status) {
        // Forward the status and message from the user service
        throw new HttpException(
          {
            message: error.response.data?.message || ['Registration failed'],
            error: error.response.data?.error || 'Bad Request',
            statusCode: error.response.status,
          },
          error.response.status,
        );
      }
      throw new HttpException(
        error.response?.data?.message || 'Internal server error',
        500,
      );
    }
  }

  async getAllUsers(authUserPayload: IAuthUserPayload) {
    const userServiceUrl = this.configService.get<string>('app.userServiceUrl');
    const res = await firstValueFrom(
      this.httpService.get(`${userServiceUrl}/users`, {
        headers: {
          Authorization: `Bearer ${authUserPayload.token}`,
          'x-user-id': JSON.stringify({
            id: authUserPayload.id,
            email: authUserPayload.email,
          }),
        },
      }),
    );
    return res.data;
  }
}
