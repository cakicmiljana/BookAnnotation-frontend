import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Edition } from '../models/edition';
import { WorksPage, WorksPageRequest } from '../models/work';

@Injectable({
  providedIn: 'root'
})
export class WorksService {

  constructor(private httpClient: HttpClient) {}

  getWorksPage(request: WorksPageRequest): Observable<WorksPage> {
    let params = new HttpParams()
      .set('page', request.page)
      .set('pageSize', request.pageSize)
      .set('sort', request.sort);
    if (request.q.trim() !== '') {
      params = params.set('q', request.q.trim());
    }
    return this.httpClient.get<WorksPage>(`${environment.apiUrl}/works`, { params });
  }

  getEditionsOfWork(workId: number): Observable<Edition[]> {
    return this.httpClient.get<Edition[]>(`${environment.apiUrl}/works/${workId}/editions`);
  }
}
