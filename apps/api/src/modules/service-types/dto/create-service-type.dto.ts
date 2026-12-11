import { IsBoolean, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateServiceTypeDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsInt()
  @Min(1)
  durationMinutes!: number;

  @IsNumber()
  @IsOptional()
  defaultPrice?: number;

  @IsBoolean()
  @IsOptional()
  active?: boolean;
}
