import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppConfigModule } from './infrastructure/config/app-config.module';
import { LoggingModule } from './infrastructure/logging/logging.module';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { StorageModule } from './infrastructure/storage/storage.module';
import { QueueModule } from './infrastructure/queue/queue.module';
import { AtividadeModule } from './application/atividade/atividade.module';
import { AuthModule } from './presentation/auth/auth.module';
import { ClientesModule } from './presentation/clientes/clientes.module';
import { UploadsModule } from './presentation/uploads/uploads.module';
import { MusicasModule } from './presentation/musicas/musicas.module';
import { PlaylistsModule } from './presentation/playlists/playlists.module';
import { ProgramacaoModule } from './presentation/programacao/programacao.module';
import { PlayerModule } from './presentation/player/player.module';
import { AssetsModule } from './presentation/assets/assets.module';
import { HealthModule } from './presentation/health/health.module';
import { AnalysisModule } from './presentation/analysis/analysis.module';

@Module({
  imports: [
    // Fundação (DAT §3.2/§4.2/§9.3)
    AppConfigModule,
    LoggingModule,
    PrismaModule,
    StorageModule,
    QueueModule,
    AtividadeModule,
    ScheduleModule.forRoot(),
    // Features
    AuthModule,
    ClientesModule,
    UploadsModule,
    MusicasModule,
    PlaylistsModule,
    ProgramacaoModule,
    PlayerModule,
    AssetsModule,
    HealthModule,
    AnalysisModule,
  ],
})
export class AppModule {}
