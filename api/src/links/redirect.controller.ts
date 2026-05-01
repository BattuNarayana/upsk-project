import {
  Controller,
  Get,
  Param,
  NotFoundException,
  GoneException,
  Res,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { LinksService } from './links.service';

@Controller('r')
export class RedirectController {
  constructor(private readonly linksService: LinksService) {}

  // 🔥 PUBLIC endpoint → higher rate limit
  @Get(':code')
  @Throttle({ default: { limit: 120, ttl: 60000 } }) // 120 requests per minute
  async redirect(@Param('code') code: string, @Res() res: Response) {
    const link = await this.linksService.findByCode(code);

    if (!link) {
      throw new NotFoundException('Link not found');
    }

    // 🔥 Expiry check
    if (link.expiresAt && new Date(link.expiresAt) < new Date()) {
      throw new GoneException('Link expired');
    }

    await this.linksService.recordClick(link.id);

    return res.redirect(link.longUrl);
  }
}