import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { MealSlot } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/auth.types';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { DishesService } from './dishes.service';

class CreateDishDto {
  @IsString() @MinLength(1) @MaxLength(80) name!: string;
  @IsOptional() @IsString() photoUrl?: string | null;
}

class DishNutritionDto {
  @IsOptional() @IsNumber() @Min(0) @Max(10000) kcal?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(1000) protein?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(1000) carbs?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(1000) fat?: number;
  @IsOptional() @IsString() @MaxLength(60) serving?: string;
}

// All fields optional (partial edit). photoUrl and slot are nullable:
// send null to clear them; omit a field to leave it unchanged. Nutrition
// fields are merged over the dish's current nutrition.
class UpdateDishDto {
  @IsOptional() @IsString() @MinLength(1) @MaxLength(80) name?: string;
  @IsOptional() @IsString() photoUrl?: string | null;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @MaxLength(80, { each: true })
  ingredients?: string[];
  @IsOptional()
  @ValidateNested()
  @Type(() => DishNutritionDto)
  nutrition?: DishNutritionDto | null;
  @IsOptional() @IsEnum(MealSlot) slot?: MealSlot | null;
}

@Controller('homes/:homeId/dishes')
@UseGuards(SupabaseAuthGuard)
export class DishesController {
  constructor(private readonly dishes: DishesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string) {
    return this.dishes.list(user, homeId);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Body() dto: CreateDishDto,
  ) {
    return this.dishes.createCustom(user, homeId, dto);
  }

  /** Admin only (enforced in service). Editing a system dish returns this
   *  home's override copy (baseSlug set); the system original is untouched. */
  @Patch(':dishId')
  update(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('dishId') dishId: string,
    @Body() dto: UpdateDishDto,
  ) {
    return this.dishes.updateDish(user, homeId, dishId, dto);
  }
}
