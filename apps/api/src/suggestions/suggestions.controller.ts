import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { SuggestionStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/auth.types';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { SuggestionsService } from './suggestions.service';

class CreateSuggestionDto {
  @IsString() @MinLength(1) @MaxLength(80) dishName!: string;
  @IsOptional() @IsString() @MaxLength(200) note?: string;
  @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) forDate?: string;
}
class DecideDto {
  @IsEnum(SuggestionStatus) status!: SuggestionStatus;
}

@Controller('homes/:homeId/suggestions')
@UseGuards(SupabaseAuthGuard)
export class SuggestionsController {
  constructor(private readonly suggestions: SuggestionsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string) {
    return this.suggestions.list(user, homeId);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Body() dto: CreateSuggestionDto,
  ) {
    return this.suggestions.create(user, homeId, dto);
  }

  @Patch(':suggestionId')
  decide(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('suggestionId') suggestionId: string,
    @Body() dto: DecideDto,
  ) {
    return this.suggestions.decide(user, homeId, suggestionId, dto.status);
  }
}
