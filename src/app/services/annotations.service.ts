import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Annotation, AnnotationInput, NotebookAnnotation } from '../models/annotation';

@Injectable({
  providedIn: 'root'
})
export class AnnotationsService {

  constructor(private httpClient: HttpClient) {}

  getAnnotations(editionId: number): Observable<Annotation[]> {
    return this.httpClient.get<Annotation[]>(`${environment.apiUrl}/editions/${editionId}/annotations`);
  }

  addAnnotation(editionId: number, annotation: AnnotationInput): Observable<Annotation> {
    return this.httpClient.post<Annotation>(`${environment.apiUrl}/editions/${editionId}/annotations`, annotation);
  }

  updateAnnotation(id: number, annotation: AnnotationInput): Observable<Annotation> {
    return this.httpClient.patch<Annotation>(`${environment.apiUrl}/annotations/${id}`, annotation);
  }

  deleteAnnotation(id: number): Observable<void> {
    return this.httpClient.delete<void>(`${environment.apiUrl}/annotations/${id}`);
  }

  getMyAnnotations(): Observable<NotebookAnnotation[]> {
    return this.httpClient.get<NotebookAnnotation[]>(`${environment.apiUrl}/me/annotations`);
  }
}
