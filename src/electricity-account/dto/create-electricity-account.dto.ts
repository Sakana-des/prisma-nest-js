import {IsInt,IsNotEmpty,IsString,Min,
} from 'class-validator';

export class CreateElectricityAccountDto {
  [x: string]: any;
  @IsInt()
  @Min(1)
  electricityServiceId: number;

  @IsString()
  @IsNotEmpty()
  customerNumber: string;

  @IsString()
  @IsNotEmpty()
  customerName: string;

  @IsString()
  @IsNotEmpty()
  address: string;
}
