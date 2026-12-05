import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { User } from '../models/user';

@Injectable({
  providedIn: 'root'
})
export class UsersService {

  constructor(private httpClient: HttpClient) {}

  // requires a token
  getCurrentUser(): Observable<User> {
    return this.httpClient.get<User>(`${environment.apiUrl}/me`);
  }

  updateProfile(username: string): Observable<User> {
    return this.httpClient.patch<User>(`${environment.apiUrl}/me`, { username });
  }

  changePassword(currentPassword: string, newPassword: string): Observable<void> {
    return this.httpClient.put<void>(`${environment.apiUrl}/me/password`, { currentPassword, newPassword });
  }

  deactivateAccount(): Observable<void> {
    return this.httpClient.delete<void>(`${environment.apiUrl}/me`);
  }
}
