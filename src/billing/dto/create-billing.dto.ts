
import {IsDateString,IsIn,IsInt,IsNumber,IsOptional,IsString,Max,Min,} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBillingDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  electricityAccountId: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  periodMonth: number;

  @Type(() => Number)
  @IsInt()
  @Min(2000)
  periodYear: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  previousMeter: number;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  currentMeter: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  tariffPerKwh: number;

  @IsDateString()
  dueDate: string;

  @IsOptional()
  @IsString()
  status?: string;
}
