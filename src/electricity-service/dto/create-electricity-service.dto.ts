import {IsBoolean,IsInt,IsNotEmpty,IsNumber,IsOptional,IsString,Min,
} from 'class-validator';

export class CreateElectricityServiceDto {
  @IsString()
  @IsNotEmpty()
  code: string;

  @IsString()
  @IsNotEmpty()
  data: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @Min(1)
  power_va: number;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price_per_kwh: number;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;
}