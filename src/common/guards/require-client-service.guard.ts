import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Request } from 'express';

export const CLIENT_SERVICE_HEADER = 'x-client-service';

/**
 * Requires callers to self-report which upstream service is making the
 * request (e.g. "jarvis"), so every notification can be attributed to its
 * caller in the audit log. No signature verification — trusted-network MVP.
 */
@Injectable()
export class RequireClientServiceGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const clientService = request.headers[CLIENT_SERVICE_HEADER];

    if (
      !clientService ||
      Array.isArray(clientService) ||
      !clientService.trim()
    ) {
      throw new BadRequestException(
        `Missing required "${CLIENT_SERVICE_HEADER}" header identifying the calling service`,
      );
    }

    return true;
  }
}
