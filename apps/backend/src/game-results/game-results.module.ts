import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventsModule } from '../events/events.module';
import { MembershipsModule } from '../memberships/memberships.module';
import { GameResultsController } from './game-results.controller';
import { GameResultsService } from './game-results.service';
import { GameResultEntity } from './entities/game-result.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GameResultEntity]), EventsModule, MembershipsModule],
  controllers: [GameResultsController],
  providers: [GameResultsService],
  exports: [GameResultsService],
})
export class GameResultsModule {}
