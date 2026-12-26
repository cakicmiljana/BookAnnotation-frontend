import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { SearchResponse } from '../models/search-response';

@Injectable({
  providedIn: 'root'
})
export class SearchService {

  constructor(private httpClient: HttpClient) {}

  searchByMeaning(editionId: number, query: string, limit: number): Observable<SearchResponse> {
    const params = new HttpParams()
      .set('mode', 'semantic')
      .set('q', query)
      .set('limit', limit);
    return this.httpClient.get<SearchResponse>(`${environment.apiUrl}/editions/${editionId}/search`, { params });
  }
}
