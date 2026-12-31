import { Body, Controller, Delete, Get, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { MealSlot } from '@prisma/client';
import { IsEnum, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/auth.types';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { MealsService } from './meals.service';

const DATE = /^\d{4}-\d{2}-\d{2}$/;

class SetMealDto {
  @Matches(DATE) date!: string;
  @IsEnum(MealSlot) slot!: MealSlot;
  @IsOptional() @IsString() dishId?: string;
  @IsOptional() @IsString() @MaxLength(80) customDishName?: string;
  @IsOptional() @IsString() customDishPhotoUrl?: string | null;
  @IsOptional() @IsString() @MaxLength(200) note?: string;
}
class CopyDayDto {
  @Matches(DATE) from!: string;
  @Matches(DATE) to!: string;
}

@Controller('homes/:homeId/meals')
@UseGuards(SupabaseAuthGuard)
export class MealsController {
  constructor(private readonly meals: MealsService) {}

  @Get()
  list(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    return this.meals.list(user, homeId, from, to);
  }

  @Put()
  set(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string, @Body() dto: SetMealDto) {
    return this.meals.setMeal(user, homeId, dto);
  }

  @Post('copy-day')
  copy(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string, @Body() dto: CopyDayDto) {
    return this.meals.copyDay(user, homeId, dto.from, dto.to);
  }

  @Delete(':date/:slot')
  clear(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('date') date: string,
    @Param('slot') slot: MealSlot,
  ) {
    return this.meals.clearMeal(user, homeId, date, slot);
  }
}
