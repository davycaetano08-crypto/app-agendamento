import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  plate!: string;

  @IsString()
  @IsNotEmpty()
  model!: string;

  @IsString()
  @IsNotEmpty()
  year!: string;

  @IsIn(['active', 'maintenance', 'inactive'])
  status!: 'active' | 'maintenance' | 'inactive';

  @IsString()
  @IsOptional()
  notes?: string;
}
