import { IsNumber, IsOptional, IsPositive, IsString } from "class-validator";

export class QueryRecipeDto {
    @IsNumber()
    @IsOptional()
    page?: number
    
    @IsNumber()
    @IsOptional()
    @IsPositive()
    quantity?: number

    @IsString()
    @IsOptional()
    keywords?:string;

    @IsString()
    @IsOptional()
    sortBy?:string;

    @IsString()
    @IsOptional()
    sortOrder?:string;
}