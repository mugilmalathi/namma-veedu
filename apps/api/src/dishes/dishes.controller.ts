import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/auth.types';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { DishesService } from './dishes.service';

class CreateDishDto {
  @IsString() @MinLength(1) @MaxLength(80) name!: string;
  @IsOptional() @IsString() photoUrl?: string | null;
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
}
