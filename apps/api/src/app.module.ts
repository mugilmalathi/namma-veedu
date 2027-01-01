import { Controller, Get, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DishesModule } from './dishes/dishes.module';
import { GroceryModule } from './grocery/grocery.module';
import { HomesModule } from './homes/homes.module';
import { MealsModule } from './meals/meals.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PrismaModule } from './prisma/prisma.module';
import { SuggestionsModule } from './suggestions/suggestions.module';
import { TrackerModule } from './tracker/tracker.module';
import { UsersModule } from './users/users.module';

@Controller('health')
class HealthController {
  @Get()
  health() {
    return { ok: true, service: 'namma-veedu-api' };
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    NotificationsModule,
    UsersModule,
    HomesModule,
    DishesModule,
    MealsModule,
    GroceryModule,
    SuggestionsModule,
    TrackerModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
