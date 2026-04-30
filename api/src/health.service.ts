import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  getHealth() {
    return { ok: true };
  }

  getLive() {
    return { status: 'alive' };
  }

  getReady() {
    return { status: 'ready' };
  }
}