import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchScopusDto {
  @IsString()
  query: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(25)
  limit?: number = 25;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  start?: number = 0;
}
