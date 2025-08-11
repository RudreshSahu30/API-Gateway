import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AUTH_ROUTE_KEY } from '../constants/request.constant';
import { JwtService } from '@nestjs/jwt';

@Injectable()
/**
 * The AuthGuard class is responsible for protecting routes by checking if a request is
 * authorized to proceed based on the presence and validity of an authentication token.
 */
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private jwtService: JwtService,
  ) {}

  /**
   * Determines if a request can proceed based on route protection and authentication.
   *
   * @param {ExecutionContext} context - The execution context containing details about the request.
   * @returns {Promise<boolean>} - Returns a promise that resolves to true if the route is a health or public route or if the token is valid, otherwise throws an error.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    console.log(
      await context.getHandler(),
      await context.getClass(),
      AUTH_ROUTE_KEY,
    );
    const isPublicRoute = this.reflector.getAllAndOverride<boolean>(
      AUTH_ROUTE_KEY,
      [context.getHandler(), context.getClass()],
    );
    console.log('isPublicRoute', isPublicRoute);

    // If the route is marked as public, allow access without authentication
    if (isPublicRoute === true) return true;

    const [, token] = request.headers.authorization?.split(' ') ?? [];
    if (!token) {
      throw new UnauthorizedException('Token Required');
    }

    const decoded = this.jwtService.decode(token, { complete: true });
    console.log(decoded);
    const isExpired = decoded.payload.exp < Math.floor(Date.now() / 1000);

    if (isExpired) {
      throw new UnauthorizedException('Jwt Token expired');
    }
    // const response = this.authSvc.validateToken(token, false, isExternalRoute);

    // if (!response) {
    //   throw new UnauthorizedException('auth.error.invalidAuthToken');
    // }

    // request.user = response;
    request.user = {
      email: decoded.payload.email,
      id: decoded.payload.id,
      token,
    };
    return true;
  }
}
