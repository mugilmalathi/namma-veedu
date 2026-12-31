import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/auth.types';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard';
import { GroceryReply, GroceryService } from './grocery.service';

class AddItemDto {
  @IsString() @MinLength(1) @MaxLength(80) name!: string;
  @IsOptional() @IsString() @MaxLength(40) quantity?: string;
  @IsString() assigneeId!: string;
  @IsOptional() @IsString() photoUrl?: string | null;
}
class ReplyDto {
  @IsIn(['VAANGITTU_VAREN', 'VEETLAYE_IRUKKU', 'LATE_AAGUM']) reply!: GroceryReply;
}

@Controller('homes/:homeId/grocery')
@UseGuards(SupabaseAuthGuard)
export class GroceryController {
  constructor(private readonly grocery: GroceryService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string) {
    return this.grocery.list(user, homeId);
  }

  @Post()
  add(@CurrentUser() user: AuthUser, @Param('homeId') homeId: string, @Body() dto: AddItemDto) {
    return this.grocery.add(user, homeId, dto);
  }

  @Post(':itemId/reply')
  reply(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('itemId') itemId: string,
    @Body() dto: ReplyDto,
  ) {
    return this.grocery.reply(user, homeId, itemId, dto.reply);
  }

  @Post(':itemId/bought')
  bought(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.grocery.markBought(user, homeId, itemId);
  }

  @Post(':itemId/undo')
  undo(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.grocery.undo(user, homeId, itemId);
  }

  @Delete(':itemId')
  remove(
    @CurrentUser() user: AuthUser,
    @Param('homeId') homeId: string,
    @Param('itemId') itemId: string,
  ) {
    return this.grocery.remove(user, homeId, itemId);
  }
}
