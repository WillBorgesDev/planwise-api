import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';

import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();

    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status = exception.getStatus();
    const ctxResponse: any = exception.getResponse();

    // Sanitize sensitive data from request
    const sanitizedRequest = this.sanitizeRequest(request);

    // Log error with context
    this.logger.error(`HTTP Exception: ${status} - ${exception.message}`, {
      status,
      path: request.url,
      method: request.method,
      userAgent: request.headers['user-agent'],
      ip: this.getClientIp(request),
      timestamp: new Date().toISOString(),
    });

    // Don't expose internal errors in production
    const errorMessage =
      process.env.NODE_ENV === 'prod' && status >= 500
        ? 'Erro interno do servidor'
        : exception.message;

    response.status(status).json({
      statusCode: status,
      message: errorMessage,
      error: ctxResponse?.error || 'Internal Server Error',
      timestamp: new Date().toISOString(),
      path: request.url,
      ...(process.env.NODE_ENV === 'local' && {
        details: ctxResponse,
        request: sanitizedRequest,
      }),
    });
  }

  private sanitizeRequest(request: Request): any {
    const sanitized = {
      method: request.method,
      url: request.url,
      headers: { ...request.headers },
      body: request.body ? { ...request.body } : undefined,
    };

    // Remove sensitive headers
    delete sanitized.headers.authorization;
    delete sanitized.headers.cookie;
    delete sanitized.headers['x-api-key'];

    // Remove sensitive body fields
    if (sanitized.body) {
      delete sanitized.body.password;
      delete sanitized.body.token;
      delete sanitized.body.secret;
    }

    return sanitized;
  }

  private getClientIp(request: Request): string {
    return (
      (request.headers['x-forwarded-for'] as string) ||
      (request.headers['x-real-ip'] as string) ||
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      'unknown'
    );
  }
}
