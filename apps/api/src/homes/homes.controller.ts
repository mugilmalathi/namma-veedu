import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/auth.types';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { HomesService } from './homes.service';

class CreateHomeDto {
  @IsString() @MinLength(1) @MaxLength(60) homeName!: string;
  @IsOptional() @IsString() @MaxLength(80) yourName?: string;
  @IsOptional() @IsString() avatarKey?: string;
}
class JoinHomeDto {
  @IsString() @MinLength(4) @MaxLength(20) code!: string;
  @IsOptional() @IsString() @MaxLength(80) yourName?: string;
  @IsOptional() @IsString() avatarKey?: string;
}

@Controller('homes')
@UseGuards(SupabaseAuthGuard)
export class HomesController {
  constructor(private readonly homes: HomesService) {}

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateHomeDto) {
    return this.homes.createHome(user, dto);
  }

  @Get('invite/:code')
  preview(@Param('code') code: string) {
    return this.homes.previewInvite(code);
  }

  @Post('join')
  join(@CurrentUser() user: AuthUser, @Body() dto: JoinHomeDto) {
    return this.homes.joinHome(user, dto);
  }

  @Get(':homeId')
  get(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string) {
    return this.homes.getHome(user, homeId);
  }

  @Post(':homeId/invite')
  regenerate(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string) {
    return this.homes.regenerateInvite(user, homeId);
  }

  @Delete(':homeId/members/:userId')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('userId') userId: string,
  ) {
    return this.homes.removeMember(user, homeId, userId);
  }
}
