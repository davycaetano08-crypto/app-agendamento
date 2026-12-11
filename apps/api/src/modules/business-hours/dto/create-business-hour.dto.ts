import { IsInt, IsNotEmpty, IsString, Max, Min, Matches } from 'class-validator';

export class CreateBusinessHourDto {
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek!: number; // 0=Sun .. 6=Sat

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{2}:\d{2}$/)
  openTime!: string; // "08:00"

  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{2}:\d{2}$/)
  closeTime!: string; // "18:00"
}
