import { Module } from '@nestjs/common';
import { RecipeService } from './recipe.service.js';
import { RecipeController } from './recipe.controller.js';

@Module({
  controllers: [RecipeController],
  providers: [RecipeService],
})
export class RecipeModule {}
