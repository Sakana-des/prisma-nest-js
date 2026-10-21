import { Injectable } from '@nestjs/common';
import { CreateIngredientDto } from './dto/create-ingredient.dto.js';
import { UpdateIngredientDto } from './dto/update-ingredient.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueryIngredientDto } from './dto/query-ingredient.dto.js';

@Injectable()
export class IngredientsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(createIngredientDto: CreateIngredientDto) {
    console.log(createIngredientDto);
    const ingredient = await this.prisma.ingredient.create({ data: createIngredientDto });
    const ingredientCount = await this.prisma.ingredient.count({ where: { recipeId: createIngredientDto.recipeId } });
    const updateRecipe = await this.prisma.recipe.update({
      where: { id: createIngredientDto.recipeId }, data: {
        serving: ingredientCount
      }
    });

    return ingredient;
  }

  findAll(query: QueryIngredientDto) {
    return this.prisma.ingredient.findMany();
  }

  findOne(id: number) {
    return this.prisma.ingredient.findUnique({ where: { id } });
  }

  update(id: number, updateIngredientDto: UpdateIngredientDto) {
    return this.prisma.ingredient.update({ where: { id }, data: updateIngredientDto });
  }

  remove(id: number) {
    return this.prisma.ingredient.delete({ where: { id } });
  }
}
