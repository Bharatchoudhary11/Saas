import {
  CallHandler,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request>();
    const path = request?.url ?? '';

    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
        path,
      })),
      catchError((error) => {
        const status = error instanceof HttpException ? error.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
        let message: string;

        if (error instanceof HttpException) {
          const response = error.getResponse();
          if (typeof response === 'string') {
            message = response;
          } else if (response && typeof response === 'object' && 'message' in response) {
            const msg = (response as any).message;
            message = Array.isArray(msg) ? msg.join(', ') : msg;
          } else {
            message = error.message;
          }
        } else {
          message = error.message ?? 'Internal server error';
        }

        const body = {
          success: false,
          error: message,
          statusCode: status,
          timestamp: new Date().toISOString(),
          path,
        };

        return throwError(() => new HttpException(body, status));
      }),
    );
  }
}
