import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { ReadingPreferences } from '../models/reading-preferences';

@Injectable({
  providedIn: 'root'
})
export class PreferencesService {

  constructor(private httpClient: HttpClient) {}

  getPreferences(): Observable<ReadingPreferences> {
    return this.httpClient.get<ReadingPreferences>(`${environment.apiUrl}/me/preferences`);
  }

  savePreferences(preferences: ReadingPreferences): Observable<ReadingPreferences> {
    return this.httpClient.put<ReadingPreferences>(`${environment.apiUrl}/me/preferences`, preferences);
  }
}
