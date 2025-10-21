import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(BadRequestException)
export class ValidationExceptionFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: 'Validation error',
      errors: this.formatValidationErrors(exceptionResponse as unknown),
    };

    response.status(status).json(errorResponse);
  }

  private formatValidationErrors(
    exceptionResponse: unknown,
  ): Array<{ field?: string; message: string }> {
    if (
      typeof exceptionResponse === 'object' &&
      exceptionResponse !== null &&
      'message' in exceptionResponse
    ) {
      const response = exceptionResponse as { message: string | string[] };
      if (Array.isArray(response.message)) {
        return response.message.map((error: string) => ({
          field: this.extractFieldFromError(error),
          message: error,
        }));
      }
      return [{ message: response.message }];
    }
    return [{ message: 'Unknown validation error' }];
  }

  private extractFieldFromError(error: string): string {
    const match = error.match(/^(\w+)\s/);
    return match ? match[1] : 'unknown';
  }
}
