import { IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreateEmployeeUnavailabilityDto {
  @IsString()
  @IsNotEmpty()
  employeeId!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date!: string; // YYYY-MM-DD

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{2}:\d{2}$/)
  startTime!: string; // HH:mm

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{2}:\d{2}$/)
  endTime!: string; // HH:mm

  @IsString()
  @IsOptional()
  reason?: string;
}
