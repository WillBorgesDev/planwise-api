import { ExecutionContext } from '@nestjs/common';
import { Request, Response } from 'express';

export const extractRequest = (
  context: ExecutionContext,
): [Request | null, Response | null] => {
  let request: Request | null = null;
  let response: Response | null = null;

  // Verifica se está chegando uma requisição http
  if (context.getType() === 'http') {
    const httpContext = context.switchToHttp();

    request = httpContext.getRequest<Request>();
    response = httpContext.getResponse<Response>();
  }

  return [request, response];
};
