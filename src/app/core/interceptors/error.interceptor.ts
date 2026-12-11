import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, EMPTY, throwError } from 'rxjs';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 0) {
        // Connection refused / backend offline
        const offlineError = new HttpErrorResponse({
          error: { message: 'Não foi possível conectar ao servidor. Verifique se o serviço está em execução.' },
          status: 0,
          statusText: 'Servidor Indisponível',
          url: error.url || undefined
        });
        return throwError(() => offlineError);
      }

      if (error.status === 403) {
        router.navigate(['/accessdenied']);
        return EMPTY;
      }

      return throwError(() => error);
    })
  );
};
