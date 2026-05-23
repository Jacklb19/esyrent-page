import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, switchMap, throwError } from 'rxjs';
import { AuthStateService } from './auth-state.service';
import { SKIP_AUTH } from './skip-auth-context';

export const authInterceptor: HttpInterceptorFn = (
  request: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const authState = inject(AuthStateService);

  if (request.context.get(SKIP_AUTH)) {
    return next(request);
  }

  const sendRequest = (token: string | null) =>
    next(token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status !== 401 || request.url.includes('/auth/refresh')) {
          return throwError(() => error);
        }

        return authState.refreshSession().pipe(
          switchMap((freshToken) =>
            next(request.clone({ setHeaders: { Authorization: `Bearer ${freshToken}` } }))
          ),
          catchError((refreshError) => {
            authState.logout();
            return throwError(() => refreshError);
          })
        );
      })
    );

  if (authState.shouldRefreshSoon() && !request.url.includes('/auth/refresh')) {
    return authState.refreshSession().pipe(
      switchMap((freshToken) => sendRequest(freshToken)),
      catchError(() => sendRequest(authState.getAccessToken()))
    );
  }

  return sendRequest(authState.getAccessToken());
};
