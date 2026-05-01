import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private apiKeyMap: Record<string, string>;

  constructor() {
    const keyA = process.env.API_KEY_A;
    const keyB = process.env.API_KEY_B;

    if (!keyA || !keyB) {
      throw new Error('API keys not configured in environment');
    }

    this.apiKeyMap = {
      [keyA]: 'userA',
      [keyB]: 'userB',
    };
  }

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();

    const key = req.headers['x-api-key'] as string;

    if (!key || !this.apiKeyMap[key]) {
      throw new UnauthorizedException('Invalid or missing API key');
    }

    (req as any).principalId = this.apiKeyMap[key];

    return true;
  }
}