import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { HealthService } from './health.service';

import { LinksController } from './links/links.controller';
import { LinksService } from './links/links.service';
import { RedirectController } from './links/redirect.controller';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000, // milliseconds (important)
        limit: 100,
      },
    ]),
  ],
  controllers: [
    AppController,
    LinksController,
    RedirectController,
  ],
  providers: [
    AppService,
    HealthService,
    LinksService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}