import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { LibraryItem } from '../models/library-item';

@Injectable({
  providedIn: 'root'
})
export class LibraryService {

  constructor(private httpClient: HttpClient) {}

  getLibrary(): Observable<LibraryItem[]> {
    return this.httpClient.get<LibraryItem[]>(`${environment.apiUrl}/me/library`);
  }

  addToLibrary(editionId: number): Observable<LibraryItem> {
    return this.httpClient.put<LibraryItem>(`${environment.apiUrl}/me/library/${editionId}`, {});
  }

  removeFromLibrary(editionId: number): Observable<void> {
    return this.httpClient.delete<void>(`${environment.apiUrl}/me/library/${editionId}`);
  }

  saveReadingPosition(editionId: number, offset: number): Observable<LibraryItem> {
    return this.httpClient.put<LibraryItem>(`${environment.apiUrl}/me/library/${editionId}/position`, { offset });
  }
}
