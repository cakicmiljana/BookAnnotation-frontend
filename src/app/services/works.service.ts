import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Edition } from '../models/edition';
import { Work } from '../models/work';

@Injectable({
  providedIn: 'root'
})
export class WorksService {

  constructor(private httpClient: HttpClient) {}

  getAllWorks(): Observable<Work[]> {
    return this.httpClient.get<Work[]>(`${environment.apiUrl}/works`);
  }

  getEditionsOfWork(workId: number): Observable<Edition[]> {
    return this.httpClient.get<Edition[]>(`${environment.apiUrl}/works/${workId}/editions`);
  }
}
