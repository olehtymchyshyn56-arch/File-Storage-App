import { Injectable, type LoggerService } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { Inject } from '@nestjs/common';

@Injectable()
export class LoggingService implements LoggerService {
  constructor(
    @Inject(WINSTON_MODULE_NEST_PROVIDER)
    private readonly logger: LoggerService,
  ) {
    if (!this.logger) {
      throw new Error('Logger not initialized');
    }
  }

  log(message: string, context?: string, meta?: Record<string, unknown>): void {
    this.logger.log(message, context, meta);
  }

  error(
    message: string,
    trace?: string,
    context?: string,
    meta?: Record<string, unknown>,
  ): void {
    this.logger.error(message, trace, context, meta);
  }

  warn(
    message: string,
    context?: string,
    meta?: Record<string, unknown>,
  ): void {
    this.logger.warn(message, context, meta);
  }

  debug(
    message: string,
    context?: string,
    meta?: Record<string, unknown>,
  ): void {
    this.logger.debug?.(message, context, meta);
  }

  verbose(
    message: string,
    context?: string,
    meta?: Record<string, unknown>,
  ): void {
    this.logger.verbose?.(message, context, meta);
  }

  logHttpRequest(
    method: string,
    url: string,
    statusCode: number,
    responseTime: number,
    ip: string,
    userAgent?: string,
  ): void {
    this.logger.log('HTTP Request', 'HTTP', {
      method,
      url,
      statusCode,
      responseTime: `${responseTime}ms`,
      ip,
      userAgent,
    });
  }

  logHttpError(
    method: string,
    url: string,
    statusCode: number,
    error: string,
    ip: string,
  ): void {
    this.logger.error('HTTP Error', error, 'HTTP', {
      method,
      url,
      statusCode,
      ip,
    });
  }

  logDatabaseQuery(query: string, duration: number, success: boolean): void {
    this.logger.debug?.('Database Query', 'DATABASE', {
      query,
      duration: `${duration}ms`,
      success,
    });
  }

  logJobStart(jobType: string, jobId: string, userId: string): void {
    this.logger.log('Job Started', 'JOB', {
      jobType,
      jobId,
      userId,
    });
  }

  logJobComplete(
    jobType: string,
    jobId: string,
    userId: string,
    duration: number,
    success: boolean,
  ): void {
    this.logger.log('Job Completed', 'JOB', {
      jobType,
      jobId,
      userId,
      duration: `${duration}ms`,
      success,
    });
  }

  logJobError(
    jobType: string,
    jobId: string,
    userId: string,
    error: string,
  ): void {
    this.logger.error('Job Failed', error, 'JOB', {
      jobType,
      jobId,
      userId,
    });
  }

  logFileUpload(
    fileName: string,
    fileSize: number,
    userId: string,
    success: boolean,
  ): void {
    this.logger.log('File Upload', 'FILE', {
      fileName,
      fileSize: `${(fileSize / 1024 / 1024).toFixed(2)}MB`,
      userId,
      success,
    });
  }

  logFileDownload(fileName: string, fileSize: number, userId: string): void {
    this.logger.log('File Download', 'FILE', {
      fileName,
      fileSize: `${(fileSize / 1024 / 1024).toFixed(2)}MB`,
      userId,
    });
  }

  logAuthentication(
    userId: string,
    method: string,
    success: boolean,
    ip: string,
  ): void {
    this.logger.log('Authentication', 'AUTH', {
      userId,
      method,
      success,
      ip,
    });
  }

  logSecurityEvent(
    event: string,
    userId?: string,
    ip?: string,
    details?: Record<string, unknown>,
  ): void {
    this.logger.warn('Security Event', 'SECURITY', {
      event,
      userId,
      ip,
      details,
    });
  }

  logPerformance(
    operation: string,
    duration: number,
    metadata?: Record<string, unknown>,
  ): void {
    this.logger.log('Performance', 'PERFORMANCE', {
      operation,
      duration: `${duration}ms`,
      ...metadata,
    });
  }
}
