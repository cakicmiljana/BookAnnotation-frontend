import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { filter, forkJoin, take } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { Edition } from '../../models/edition';
import { Note } from '../../models/note';
import { NotebookAnnotation } from '../../models/annotation';
import { NotesService } from '../../services/notes.service';
import { AnnotationsService } from '../../services/annotations.service';
import { AppState } from '../../store/app.state';
import * as LibraryActions from '../../store/library/library.actions';
import { selectLibraryState } from '../../store/library/library.selector';
interface NotebookEntry {
    edition: Edition;
    content: string;
    annotations: NotebookAnnotation[];
}
@Component({ selector: 'app-notes-overview', standalone: false, templateUrl: './notes-overview.component.html', styleUrls: ['./notes-overview.component.css'] })
export class NotesOverviewComponent implements OnInit {
    entries: NotebookEntry[] = [];
    query = '';
    tab = 'notes';
    loading = true;
    error = false;
    
    private destroyRef = inject(DestroyRef);
    
    constructor(private store: Store<AppState>, private notesService: NotesService, private annotationsService: AnnotationsService) { }

    ngOnInit(): void {
        this.store.dispatch(LibraryActions.loadLibrary());
        forkJoin({
            library: this.store.select(selectLibraryState).pipe(
                filter(state => state.loaded || state.error !== null),
                take(1)
            ),
            notes: this.notesService.getMyNotes(),
            annotations: this.annotationsService.getMyAnnotations()
        }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
            next: result => {
                if (result.library.error) {
                    this.error = true;
                    this.loading = false;
                    return;
                }
                this.entries = this.buildEntries(result.library.items, result.notes, result.annotations);
                this.loading = false;
            },
            error: () => {
                this.error = true;
                this.loading = false;
            }
        });
    }
    
    private buildEntries(editions: Edition[], notes: Note[], annotations: NotebookAnnotation[]): NotebookEntry[] {
        const entries: NotebookEntry[] = [];
        for (const edition of editions) {
            const note = notes.find(item => item.editionId === edition.id);
            const editionAnnotations = annotations.filter(item => item.editionId === edition.id);
            entries.push({
                edition: edition,
                content: note ? note.content : '',
                annotations: editionAnnotations
            });
        }
        return entries;
    }
    
    get visibleEntries(): NotebookEntry[] { 
        return this.entries.filter(entry => (entry.edition.work.title + ' ' + entry.edition.work.author + ' ' + entry.content).toLowerCase().includes(this.query.toLowerCase())); 
    }
    
    get noteCount(): number { 
        return this.entries.filter(entry => entry.content).length; 
    }
    
    get annotationCount(): number { 
        return this.entries.reduce((count, entry) => count + entry.annotations.length, 0); 
    }
}
