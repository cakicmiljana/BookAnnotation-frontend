import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Bookmark } from '../models/bookmark';

@Injectable({
  providedIn: 'root'
})
export class BookmarksService {

  constructor(private httpClient: HttpClient) {}

  getBookmarks(editionId: number): Observable<Bookmark[]> {
    return this.httpClient.get<Bookmark[]>(`${environment.apiUrl}/editions/${editionId}/bookmarks`);
  }

  addBookmark(editionId: number, offset: number): Observable<Bookmark> {
    return this.httpClient.post<Bookmark>(`${environment.apiUrl}/editions/${editionId}/bookmarks`, { offset });
  }

  deleteBookmark(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${environment.apiUrl}/bookmarks/${id}`);
  }
}
