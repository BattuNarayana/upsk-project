import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { CreateLinkDto } from './dto/create-link.dto';

@Injectable()
export class LinksService {
  private prisma = new PrismaClient();

  // 🔐 URL VALIDATION (hardened)
  private validateUrl(raw: string): string {
    if (!raw) throw new BadRequestException('URL required');

    const trimmed = raw.trim();

    // 🚨 Reject control characters
    if (/[\x00-\x1F\x7F]/.test(trimmed)) {
      throw new BadRequestException('Invalid URL');
    }

    let url: URL;
    try {
      url = new URL(trimmed);
    } catch {
      throw new BadRequestException('Invalid URL format');
    }

    const protocol = url.protocol.toLowerCase();

    // 🚨 Allow only http/https
    if (protocol !== 'http:' && protocol !== 'https:') {
      throw new BadRequestException('Only http/https allowed');
    }

    // 🚨 Block userinfo phishing
    if (url.username || url.password) {
      throw new BadRequestException('Userinfo in URL is not allowed');
    }

    return url.toString();
  }

  // 🔥 CREATE (scoped to principal)
  async create(dto: CreateLinkDto, principalId: string) {
    const longUrl = this.validateUrl(dto.long_url);

    // 🔥 EXPIRY VALIDATION
    let expiresAt: Date | null = null;

    if (dto.expires_at) {
      const exp = new Date(dto.expires_at);

      if (isNaN(exp.getTime())) {
        throw new BadRequestException('Invalid expires_at format');
      }

      if (exp <= new Date()) {
        throw new BadRequestException('expires_at must be in the future');
      }

      expiresAt = exp;
    }

    const code = Math.random().toString(36).substring(2, 8);

    return this.prisma.link.create({
      data: {
        code,
        longUrl,
        createdBy: principalId, // 🔥 ownership binding
        expiresAt,
        tags: dto.tags || [],
      },
    });
  }

  // 🔓 PUBLIC lookup (used by redirect)
  async findByCode(code: string) {
    return this.prisma.link.findUnique({
      where: { code },
    });
  }

  // 📊 CLICK TRACKING (basic for now)
  async recordClick(linkId: string) {
    return this.prisma.clickEvent.create({
      data: {
        linkId,
        userAgent: 'unknown', // can be improved later
        referrer: null,
        ipHash: 'dummy',
      },
    });
  }

  // 🔥 LIST (STRICT OWNER SCOPING)
  async list(page = 1, limit = 10, principalId: string) {
    const safeLimit = Math.min(limit, 50); // 🔥 prevent abuse
    const skip = (page - 1) * safeLimit;

    const [items, total] = await Promise.all([
      this.prisma.link.findMany({
        where: { createdBy: principalId },
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.link.count({
        where: { createdBy: principalId },
      }),
    ]);

    return {
      page,
      limit: safeLimit,
      total,
      items,
    };
  }

  // 🔥 GET BY ID (SECURE: IDOR-PROOF)
  async getById(id: string, principalId: string) {
    const link = await this.prisma.link.findFirst({
      where: {
        id,
        createdBy: principalId,
      },
    });

    if (!link) {
      // 🔥 critical: hides existence → prevents enumeration
      throw new NotFoundException('Link not found');
    }

    return link;
  }
}