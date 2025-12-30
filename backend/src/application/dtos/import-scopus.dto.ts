import { IsString, IsNotEmpty } from 'class-validator';

export class ImportScopusDto {
  @IsString()
  @IsNotEmpty()
  scopusId: string;
}
