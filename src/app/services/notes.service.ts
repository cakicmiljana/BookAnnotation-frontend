import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Note } from '../models/note';

@Injectable({
  providedIn: 'root'
})
export class NotesService {

  constructor(private httpClient: HttpClient) {}

  getNote(editionId: number): Observable<Note | null> {
    return this.httpClient.get<Note | null>(`${environment.apiUrl}/editions/${editionId}/note`);
  }

  saveNote(editionId: number, content: string): Observable<Note> {
    return this.httpClient.put<Note>(`${environment.apiUrl}/editions/${editionId}/note`, { content });
  }

  getMyNotes(): Observable<Note[]> {
    return this.httpClient.get<Note[]>(`${environment.apiUrl}/me/notes`);
  }
}
