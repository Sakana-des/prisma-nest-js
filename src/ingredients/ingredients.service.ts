import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateIngredientDto } from './dto/create-ingredient.dto.js';
import { UpdateIngredientDto } from './dto/update-ingredient.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueryIngredientDto } from './dto/query-ingredient.dto.js';

@Injectable()
export class IngredientsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createIngredientDto: CreateIngredientDto) {
    const { name, quantity, unit, recipeId } = createIngredientDto;
    const ingredient = await this.prisma.ingredient.create({
      data: {
        name,
        quantity,
        unit,
        recipe: { connect: { id: recipeId } },
      },
    });
    return {
      message: 'Ingredient created successfully',
      data: ingredient,
    };
  }

  async findAll(query: QueryIngredientDto) {
    const { page = 1, quantity = 10, keywords, sortBy, sortOrder } = query;
    const take = quantity || undefined;
    const skip = page && quantity ? (page - 1) * quantity : undefined;
    const sortField = sortBy || 'createdAt';
    const sortOrderValue: 'asc' | 'desc' = (sortOrder as 'asc' | 'desc') || 'desc';

    const ingredients = await this.prisma.ingredient.findMany({
      take,
      skip,
      orderBy: sortField ? { [sortField]: sortOrderValue } : undefined,
      where: keywords
        ? {
            OR: [
              { name: { contains: keywords, mode: 'insensitive' } },
            ],
          }
        : {},
    });

    return {
      message: 'Ingredients retrieved successfully',
      data: ingredients,
    };
  }

  async findOne(id: number) {
    const ingredient = await this.prisma.ingredient.findUnique({ where: { id } });
    if (!ingredient) {
      throw new NotFoundException(`Ingredient with id ${id} not found`);
    }
    return {
      message: 'Ingredient retrieved successfully',
      data: ingredient,
    };
  }

  async update(id: number, updateIngredientDto: UpdateIngredientDto) {
    const ingredient = await this.prisma.ingredient.findUnique({ where: { id } });
    if (!ingredient) {
      throw new NotFoundException(`Ingredient with id ${id} not found`);
    }
    const updated = await this.prisma.ingredient.update({
      where: { id },
      data: updateIngredientDto,
    });
    return {
      message: 'Ingredient updated successfully',
      data: updated,
    };
  }

  async remove(id: number) {
    const ingredient = await this.prisma.ingredient.findUnique({ where: { id } });
    if (!ingredient) {
      throw new NotFoundException(`Ingredient with id ${id} not found`);
    }
    await this.prisma.ingredient.delete({ where: { id } });
    return {
      message: `Ingredient with id ${id} deleted successfully`,
    };
  }
}
