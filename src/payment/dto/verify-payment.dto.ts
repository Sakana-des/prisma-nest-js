import { IsOptional, IsString, MaxLength } from 'class-validator';

export class VerifyPaymentDto {
  @IsOptional()
  @IsString()
  @MaxLength(255)
  note?: string;
}