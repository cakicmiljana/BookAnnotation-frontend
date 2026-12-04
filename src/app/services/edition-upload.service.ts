import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Edition } from '../models/edition';

@Injectable({
  providedIn: 'root'
})
export class EditionUploadService {

  constructor(private httpClient: HttpClient) {}

  uploadEdition(formData: FormData): Observable<Edition> {
    return this.httpClient.post<Edition>(`${environment.apiUrl}/editions`, formData);
  }
}
