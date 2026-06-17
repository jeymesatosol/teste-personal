import { Module } from '@nestjs/common';
import { DashboardService } from '../../application/dashboard/dashboard.service';
import { PlayerService } from '../../application/player/player.service';
import { DashboardController } from '../dashboard/dashboard.controller';
import { PlayerController } from './player.controller';

/** Player do cliente + dashboard operacional (compartilham PlayerService). */
@Module({
  controllers: [PlayerController, DashboardController],
  providers: [PlayerService, DashboardService],
  exports: [PlayerService],
})
export class PlayerModule {}
