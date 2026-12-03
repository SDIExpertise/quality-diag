import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpErrorResponse } from '@angular/common/http'
import { inject } from '@angular/core'
import { catchError, switchMap, throwError } from 'rxjs'
import { AuthService } from '../services/auth.service'
import { Router } from '@angular/router'

const SKIP_PATHS = ['/auth/login', '/auth/refresh']

export const jwtInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
) => {
  const authService = inject(AuthService)
  const router = inject(Router)

  const shouldSkip = SKIP_PATHS.some(path => req.url.includes(path))
  if (shouldSkip) {
    return next(req)
  }

  const token = authService.getToken()
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        return authService.refreshToken().pipe(
          switchMap(() => {
            const newToken = authService.getToken()
            const retryReq = newToken
              ? req.clone({ setHeaders: { Authorization: `Bearer ${newToken}` } })
              : req
            return next(retryReq)
          }),
          catchError(refreshError => {
            router.navigate(['/login'])
            return throwError(() => refreshError)
          })
        )
      }
      return throwError(() => error)
    })
  )
}
