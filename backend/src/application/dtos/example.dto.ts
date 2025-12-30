// DTOs (Data Transfer Objects) go here
// These define the shape of data for API requests and responses

import { IsString, IsNotEmpty, MinLength } from 'class-validator';

export class CreateExampleDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  name: string;
}

export class ExampleResponseDto {
  id: string;
  name: string;
  createdAt: string;
}
