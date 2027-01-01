import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { IsString, Matches } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/auth.types';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { TrackerService } from './tracker.service';

class ToggleDto {
  @IsString() @Matches(/^\d{4}-\d{2}-\d{2}$/) date!: string;
}

@Controller('tracker')
@UseGuards(SupabaseAuthGuard)
export class TrackerController {
  constructor(private readonly tracker: TrackerService) {}

  @Get('gym')
  gym(@CurrentUser() user: AuthUser, @Query('month') month: string) {
    return this.tracker.gymMonth(user, month ?? '');
  }

  @Post('gym/toggle')
  toggle(@CurrentUser() user: AuthUser, @Body() dto: ToggleDto) {
    return this.tracker.toggleGym(user, dto.date);
  }
}
