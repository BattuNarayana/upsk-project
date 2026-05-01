import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { LinksService } from './links.service';
import { CreateLinkDto } from './dto/create-link.dto';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { Throttle } from '@nestjs/throttler';

@Controller('links')
@UseGuards(ApiKeyGuard) // 🔥 protect all admin routes
export class LinksController {
  constructor(private readonly linksService: LinksService) {}

  // 🔥 STRICT: prevent spam creation
  @Post()
  @Throttle({ default: { limit: 20, ttl: 60000 } }) // 20 requests per 60 seconds
  async create(@Body() dto: CreateLinkDto, @Req() req: Request) {
    const principalId = (req as any).principalId;
    return this.linksService.create(dto, principalId);
  }

  // 🔥 MODERATE: reading individual link
  @Get(':id')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  async getById(@Param('id') id: string, @Req() req: Request) {
    const principalId = (req as any).principalId;
    return this.linksService.getById(id, principalId);
  }

  // 🔥 MODERATE: listing links
  @Get()
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  async list(
    @Req() req: Request,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const principalId = (req as any).principalId;

    const p = page ? parseInt(page, 10) : 1;
    const l = limit ? parseInt(limit, 10) : 10;

    return this.linksService.list(p, l, principalId);
  }
}