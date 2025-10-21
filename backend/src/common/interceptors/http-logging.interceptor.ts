import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';
import { LoggingService } from '../services/logging.service';
import { throwError } from 'rxjs';

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  constructor(private readonly loggingService: LoggingService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url } = request;
    const ip = request.ip || request.connection?.remoteAddress || 'unknown';
    const userAgent = request.get('User-Agent') || '';
    const startTime = Date.now();

    this.loggingService.log('Incoming Request', 'HTTP', {
      method,
      url,
      ip,
      userAgent,
      timestamp: new Date().toISOString(),
    });

    return next.handle().pipe(
      tap(() => {
        const { statusCode } = response;
        const contentLength = response.get('content-length');
        const responseTime = Date.now() - startTime;

        this.loggingService.logHttpRequest(
          method,
          url,
          statusCode,
          responseTime,
          ip,
          userAgent,
        );

        if (responseTime > 1000) {
          this.loggingService.logPerformance(`${method} ${url}`, responseTime, {
            statusCode,
            contentLength: contentLength || 0,
            ip,
          });
        }
      }),
      catchError((error: unknown) => {
        // Type guard for error with status property
        const isHttpException = (
          err: unknown,
        ): err is { status: number; message: string } => {
          return typeof err === 'object' && err !== null && 'status' in err;
        };

        const statusCode = isHttpException(error) ? error.status : 500;
        const errorMessage = isHttpException(error)
          ? error.message
          : 'Unknown error';

        this.loggingService.logHttpError(
          method,
          url,
          statusCode,
          errorMessage,
          ip,
        );

        return throwError(() => error);
      }),
    );
  }
}
