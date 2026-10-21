import { Injectable } from '@nestjs/common';
import { CreateRecipeDto } from './dto/create-recipe.dto.js';
import { UpdateRecipeDto } from './dto/update-recipe.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { QueryRecipeDto } from './dto/query-recipe.dto.js';



@Injectable()
export class RecipeService {
  constructor(private readonly prisma:PrismaService){}
  async create(createRecipeDto: CreateRecipeDto) {
    const {title, description, cooking_time, serving, difficulty} = createRecipeDto
  
    const recipe = await this.prisma.recipe.create({
      data:{
        title,
        description,
        cooking_time,
        serving,
        difficulty
      }
    })
  return{
    message: 'Recipe created successfully',
    data: recipe
  }
  }

  async findAll(dto : QueryRecipeDto) {
    const {page=1,quantity=10,keywords,sortBy,sortOrder} = dto
    const take = quantity || undefined
    const skip = page && quantity ? (page-1)*quantity : undefined
    const sortField = sortBy || 'createdAt';
    const sortOrderValue = sortOrder || 'desc';

    const sort = {}
    if(sortField){
      sort
    }

    const recipe = await this.prisma.recipe.findMany({
      take,
      skip,
      orderBy:sort,
      where:keywords?{
        OR:[
          {title:{contains:keywords,mode:'insensitive'}},
          {description:{contains:keywords,mode:'insensitive'}},
        ],
      }
      : {}
    });
    return{
      message:"recipe retrived successfully",
      data:recipe,
    }
  }

  async findOne(id: number) {
    const recipe = await this.prisma.recipe.findUnique({where:{id}});
    return{
      message:"recipe retrived successfully",
      data:recipe,
    }
  }

  async update(id: number, updateRecipeDto: UpdateRecipeDto) {
    const {title,description,cooking_time,serving,difficulty} = updateRecipeDto
  
    const existingRecipe = await this.prisma.recipe.findUnique({
      where:{id}
    })

    if(!existingRecipe){
      return{
        message:"Recipe not found",
        data:null,
      }
    }

    const recipe = await this.prisma.recipe.update({
      where:{id},
      data:{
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
      where:{id}
    })

    return{
      message:"recipe deleted successfully",
    }
  }
}
