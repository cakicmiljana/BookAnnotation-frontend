import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { LoginResponse } from '../dtos/LoginResponse';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private httpClient: HttpClient) {}

  login(username: string, password: string): Observable<LoginResponse> {
    return this.httpClient
      .post<LoginResponse>(`${environment.apiUrl}/auth/login`, { username, password })
      .pipe(
        catchError((error: HttpErrorResponse) => {
          const message =
            error.status === 401 ? 'Invalid username or password'
            : error.status === 0 ? 'Host unreachable.'
            : error.error?.message ?? 'Login failed';
          return throwError(() => new Error(Array.isArray(message) ? message.join(', ') : message));
        })
      );
  }

  register(username: string, email: string, password: string): Observable<LoginResponse> {
    return this.httpClient
      .post<LoginResponse>(`${environment.apiUrl}/auth/register`, { username, email, password })
      .pipe(
        catchError((error: HttpErrorResponse) => {
          const message =
            error.status === 0 ? 'Host unreachable.'
            : error.error?.message ?? 'Sign up failed';
          return throwError(() => new Error(Array.isArray(message) ? message.join(', ') : message));
        })
      );
  }
}
