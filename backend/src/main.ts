import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { HttpLoggingInterceptor } from './common/interceptors/http-logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingService } from './common/services/logging.service';
import cookieParser from 'cookie-parser';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const loggingService = app.get(LoggingService);

  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  app.use(cookieParser());

  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));

  const appConfiguration = configService.get('app') as {
    port: number;
    apiPrefix: string;
    cors: any;
    validation: any;
  };
  const port = appConfiguration.port;
  const apiPrefix = appConfiguration.apiPrefix;

  app.enableCors(appConfiguration.cors);

  app.setGlobalPrefix(apiPrefix);

  // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
  app.useGlobalPipes(new ValidationPipe(appConfiguration.validation));

  app.useGlobalFilters(new GlobalExceptionFilter());
  app.useGlobalInterceptors(
    new HttpLoggingInterceptor(loggingService),
    new TransformInterceptor(),
  );

  const config = new DocumentBuilder()
    .setTitle('File Storage API')
    .setDescription('REST API for file storage system')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  await app.listen(port);

  const portNum = port;
  const apiPrefixStr = apiPrefix;

  loggingService.log('Server Started', 'BOOTSTRAP', {
    port: portNum,
    apiPrefix: apiPrefixStr,
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    platform: process.platform,
    uptime: process.uptime(),
  });

  loggingService.log(
    `🚀 Server running on http://localhost:${port}${apiPrefix}`,
    'BOOTSTRAP',
  );
  loggingService.log(
    `📘 Swagger docs on http://localhost:${port}/docs`,
    'BOOTSTRAP',
  );
  loggingService.log(
    `🏥 Health check on http://localhost:${port}${apiPrefix}/health`,
    'BOOTSTRAP',
  );
  loggingService.log(`🌐 CORS enabled for frontend development`, 'BOOTSTRAP');
  loggingService.log(
    `✅ Winston logging, health monitoring, and error handling configured`,
    'BOOTSTRAP',
  );
}
void bootstrap();
