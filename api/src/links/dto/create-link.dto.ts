import {
  IsOptional,
  IsString,
  IsArray,
  ArrayMaxSize,
  IsISO8601,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateLinkDto {
  @IsString()
  @Transform(({ value }) => value.trim())
  long_url: string;

  @IsOptional()
  @IsISO8601()
  expires_at?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  tags?: string[];
}