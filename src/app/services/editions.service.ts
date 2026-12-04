import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Edition } from '../models/edition';

@Injectable({
  providedIn: 'root'
})
export class EditionsService {

  constructor(private httpClient: HttpClient) {}

  getAllEditions(): Observable<Edition[]> {
    return this.httpClient.get<Edition[]>(`${environment.apiUrl}/editions`);
  }

  getEditionById(id: number): Observable<Edition> {
    return this.httpClient.get<Edition>(`${environment.apiUrl}/editions/${id}`);
  }

  getEditionContent(id: number): Observable<string> {
    return this.httpClient
      .get<{ content: string }>(`${environment.apiUrl}/editions/${id}/content`)
      .pipe(map(response => response.content));
  }

  getPageContent(id: number, page: number, pageSize: number): Observable<string> {
    return this.getEditionContent(id).pipe(
      map(content => {
        if (!content) return '';
        const start = page * pageSize;
        const end = start + pageSize;
        return content.substring(start, end);
      })
    );
  }

  uploadEdition(formData: FormData): Observable<Edition> {
    return this.httpClient.post<Edition>(`${environment.apiUrl}/editions`, formData);
  }
}
