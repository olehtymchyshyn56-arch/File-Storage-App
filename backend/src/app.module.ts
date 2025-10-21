import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { WinstonModule } from 'nest-winston';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { FoldersModule } from './folders/folders.module';
import { FilesModule } from './files/files.module';
import { PermissionsModule } from './permissions/permissions.module';
import { SearchModule } from './search/search.module';
import { JobsModule } from './jobs/jobs.module';
import { HealthModule } from './health/health.module';
import appConfig from './config/app.config';
import { winstonConfig } from './config/winston.config';
import { LoggingService } from './common/services/logging.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
    }),
    WinstonModule.forRoot(winstonConfig),
    PrismaModule,
    AuthModule,
    UsersModule,
    FoldersModule,
    FilesModule,
    PermissionsModule,
    SearchModule,
    JobsModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService, LoggingService],
  exports: [LoggingService],
})
export class AppModule {}
