import { SetMetadata } from '@nestjs/common';
import { AUTH_ROUTE_KEY } from '../constants/request.constant';
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { IRequest } from '../interface/request.interfacce';

/**
 * Decorator to mark a route as public (no authentication required)
 * Apply this decorator to controller methods that should bypass authentication
 */
export const Public = () => SetMetadata(AUTH_ROUTE_KEY, true);

export const AuthUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<IRequest>();
    return request.user;
  },
);
