import { PartialType } from '@nestjs/mapped-types';
import { CreateRecipeDto } from './create-recipe.dto.js';
import { IsIn, IsOptional, IsString } from 'class-validator';

export class UpdateRecipeDto extends PartialType(CreateRecipeDto) {
    @IsOptional()
    @IsString()
    title?: string | undefined;

    @IsOptional()
    @IsString()
    description?: string | undefined;

    @IsOptional()
    @IsString()
    cooking_time?: number | undefined;

    @IsOptional()
    @IsString()
    serving?: number | undefined;

    @IsOptional()
    @IsString()
    @IsIn(['Easy','Medium','Hard'])
    difficulty?: string | undefined;
}
