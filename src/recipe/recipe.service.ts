import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateRecipeDto } from './dto/create-recipe.dto.js';
import { UpdateRecipeDto } from './dto/update-recipe.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueryRecipeDto } from './dto/query-recipe.dto.js';
import { SupabaseStorageService } from '../supabase-storage/supabase-storage.service.js';
import { randomUUID } from 'node:crypto';
import * as path from 'node:path';

@Injectable()
export class RecipeService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: SupabaseStorageService,
  ) { }

  fileFilter(file: Express.Multer.File) {
    const MAX_FILE = 5 * 1024 * 1024; // 5mb
    const ALLOWED_TYPES = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/webp',
    ];

    if (file.size > MAX_FILE) {
      throw new BadRequestException('file too large');
    }

    if (!ALLOWED_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file types');
    }
  }
  async create(createRecipeDto: CreateRecipeDto, image?: Express.Multer.File) {
    const { title, description, cooking_time, serving, difficulty } = createRecipeDto;

    let imagePath: string | null = null;

    if (image) {
      this.fileFilter(image);
      const fileName = `${new Date().getTime()}-${image.originalname}`;
      imagePath = fileName;

      await this.storage.uploadFile(image, imagePath);
    }

    const recipe = await this.prisma.recipe.create({
      data: {
        title,
        description,
        cooking_time: Number(cooking_time),
        serving: Number(serving),
        difficulty,
        image: imagePath,
      },
    });

    return {
      message: 'Recipe created successfully',
      data: recipe,
    };
  }

  async findAll(dto: QueryRecipeDto) {
    const { page = 1, quantity = 10, keywords, sortBy, sortOrder } = dto
    const take = quantity || undefined
    const skip = page && quantity ? (page - 1) * quantity : undefined
    const sortField = sortBy || 'createdAt';
    const sortOrderValue = sortOrder || 'desc';

    const sort = {}
    if (sortField) {
      sort
    }

    const recipe = await this.prisma.recipe.findMany({
      take,
      skip,
      orderBy: sort,
      where: keywords ? {
        OR: [
          { title: { contains: keywords, mode: 'insensitive' } },
          { description: { contains: keywords, mode: 'insensitive' } },
        ],
      }
        : {}
    });
    return {
      message: "recipe retrived successfully",
      data: recipe,
    }
  }

  async findOne(id: number) {
    const recipe = await this.prisma.recipe.findUnique({ where: { id } });
    return {
      message: "recipe retrived successfully",
      data: recipe,
    }
  }

  async update(id: number, updateRecipeDto: UpdateRecipeDto) {
    const { title, description, cooking_time, serving, difficulty } = updateRecipeDto

    const existingRecipe = await this.prisma.recipe.findUnique({
      where: { id }
    })

    if (!existingRecipe) {
      return {
        message: "Recipe not found",
        data: null,
      }
    }

    const recipe = await this.prisma.recipe.update({
      where: { id },
      data: {
        title,
        description,
        cooking_time,
        serving,
        difficulty
      }
    })


  }

  async remove(id: number) {
    const existingRecipe = await this.prisma.recipe.findUnique({
      where: { id }
    })

    return {
      message: "recipe deleted successfully",
    }
  }
}
