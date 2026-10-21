import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, Min } from 'class-validator';

export class CreateRecipeDto {
    @IsNotEmpty()
    @IsString()
    title: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNotEmpty()
    @IsNumber()
    cooking_time: number;

    @IsNotEmpty()
    @IsNumber()
    serving:number;

    @IsNotEmpty()
    @IsString()
    @IsIn(["Easy","Medium","Hard"])
    difficulty:string;
}