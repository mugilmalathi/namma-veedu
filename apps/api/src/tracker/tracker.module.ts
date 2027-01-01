import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { TrackerController } from './tracker.controller';
import { TrackerService } from './tracker.service';

@Module({ imports: [UsersModule], controllers: [TrackerController], providers: [TrackerService] })
export class TrackerModule {}
