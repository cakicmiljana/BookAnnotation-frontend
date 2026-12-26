import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Analysis, AnalysisRequest, FollowUpRequest } from '../models/analysis';

@Injectable({
  providedIn: 'root'
})
export class AnalysisService {

  constructor(private httpClient: HttpClient) {}

  analyze(request: AnalysisRequest): Observable<Analysis> {
    return this.httpClient.post<Analysis>(`${environment.apiUrl}/analysis`, request);
  }

  askFollowUp(request: FollowUpRequest): Observable<{ answer: string }> {
    return this.httpClient.post<{ answer: string }>(`${environment.apiUrl}/analysis/follow-up`, request);
  }
}
