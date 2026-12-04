import { afterNextRender, Component, DestroyRef, ElementRef, Injector, OnInit, ViewChild, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, of, switchMap } from 'rxjs';
import { AppState } from '../../store/app.state';
import { selectAnnotations, selectAnnotationsError } from '../../store/annotations/annotations.selector';
import * as AnnotationsActions from '../../store/annotations/annotations.actions';
import { selectNotesState } from '../../store/notes/notes.selector';
import * as NotesActions from '../../store/notes/notes.actions';
import { Edition } from '../../models/edition';
import { Annotation, AnnotationInput } from '../../models/annotation';
import { Note } from '../../models/note';
import { Bookmark } from '../../models/bookmark';
import { ReadingPreferences } from '../../models/reading-preferences';
import { EditionsService } from '../../services/editions.service';
import { PreferencesService } from '../../services/preferences.service';
import { LibraryService } from '../../services/library.service';
import { BookmarksService } from '../../services/bookmarks.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PresentationService } from '../../ui/presentation.service';
import { TextAnnotator } from '../../helper classes/TextAnnotator';
import { ANNOTATION_COLORS } from '../../ui/annotation-fields.component';
import { TextMatch } from '../../ui/edition-search/text-search';
interface ReadingSegment {
    text: string;
    annotation?: Annotation;
    match: boolean;
}
@Component({
    selector: 'app-edition-annotator', templateUrl: './edition-annotator.component.html',
    styleUrls: ['./edition-annotator.component.css', './reader-surface.css', './reader-panels.css', './reader-annotations.css', './reader-appearance.css', './reader-responsive.css'], standalone: false
})
export class EditionAnnotatorComponent implements OnInit {
    edition: Edition | null = null;
    allAnnotations: Annotation[] = [];
    note: Note | undefined;
    noteContent = '';
    noteStatus = '';
    annotationError: string | null = null;
    bookmarks: Bookmark[] = [];
    currentPage = 0;
    pageSize = 3000;
    totalPages = 0;
    pageText = '';
    fullContent = '';
    selectedText = '';
    selectedStart = 0;
    selectedEnd = 0;
    selectedAnnotation: Annotation | null = null;
    mode: 'read' | 'notes' = 'read';
    showSearch = false;
    panel: 'annotations' | 'notes' = 'annotations';
    showPanel = window.matchMedia('(min-width: 801px)').matches;
    showContents = false;
    showAppearance = false;
    focusMode = false;
    fontSize = 21;
    lineHeight = 1.85;
    readingWidth = 'comfortable';
    font = 'serif';
    theme = 'paper';
    showHighlights = true;
    tagFilter = '';
    editorOpen = false;
    draftColor = 'lightyellow';
    draftTag = '';
    draftComment = '';
    confirmDelete = false;
    loadError = false;
    loading = true;
    selectionReady = false;
    activeMatch: TextMatch | null = null;
    @ViewChild('readerContent') readerContent?: ElementRef<HTMLElement>;
    @ViewChild('searchToggle') searchToggle?: ElementRef<HTMLButtonElement>;
    colors = ANNOTATION_COLORS;
    private annotator = new TextAnnotator();
    private destroyRef = inject(DestroyRef);
    private injector = inject(Injector);
    constructor(private store: Store<AppState>, private editionsService: EditionsService, private preferencesService: PreferencesService, private libraryService: LibraryService, private bookmarksService: BookmarksService, private route: ActivatedRoute, public ui: PresentationService, private snackBar: MatSnackBar) { }
    ngOnInit(): void {
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            const mode = params.get('mode');
            const panel = params.get('panel');
            this.mode = mode === 'notes' ? 'notes' : 'read';
            this.showSearch = mode === 'search';
            if (panel === 'notes') {
                this.panel = panel;
                this.showPanel = true;
            }
        });
        this.loadPreferences();
        this.route.paramMap.pipe(
            switchMap(params => {
                this.loading = true;
                const id = Number((params.get('id') || '').replace(/^:/, ''));
                return forkJoin({
                    edition: this.editionsService.getEditionById(id),
                    content: this.editionsService.getEditionContent(id),
                    library: this.libraryService.getLibrary().pipe(catchError(() => of([])))
                }).pipe(catchError(() => of(null)));
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(result => {
            this.loading = false;
            this.allAnnotations = [];
            this.bookmarks = [];
            this.noteContent = '';
            this.noteStatus = '';
            this.note = undefined;
            this.currentPage = 0;
            this.editorOpen = false;
            this.activeMatch = null;
            this.selectionReady = false;
            this.selectedText = '';
            if (!result) {
                this.edition = null;
                this.loadError = true;
                return;
            }
            this.loadError = false;
            this.edition = result.edition;
            this.fullContent = result.content;
            this.pageSize = result.edition.pageSize || 3000;
            this.totalPages = Math.max(1, Math.ceil(this.fullContent.length / this.pageSize));
            const libraryItem = result.library.find(item => item.id === result.edition.id);
            if (libraryItem) {
                const savedPage = Math.floor(libraryItem.lastPosition / this.pageSize);
                this.currentPage = Math.min(savedPage, this.totalPages - 1);
            }
            this.setPageText();
            this.saveReadingPosition();
            this.store.dispatch(AnnotationsActions.loadAnnotations({ editionId: result.edition.id }));
            this.store.dispatch(NotesActions.getNote({ editionId: result.edition.id }));
            this.loadBookmarks(result.edition.id);
        });
        this.store.select(selectAnnotations).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(items => {
            const editionAnnotations = items.filter(item => item.editionId === this.edition?.id);
            this.allAnnotations = editionAnnotations.map(item => ({ ...item }));
        });
        this.store.select(selectAnnotationsError).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(error => {
            this.annotationError = error;
        });
        this.store.select(selectNotesState).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(state => {
            if (!this.edition) {
                return;
            }
            if (this.noteStatus === 'Saving…' && !state.saving) {
                this.noteStatus = state.error ? 'Could not save your note' : 'Saved';
            }
            const note = state.notes.find(item => item.editionId === this.edition?.id);
            if (note && note !== this.note && this.noteStatus !== 'Unsaved changes') {
                this.note = note;
                this.noteContent = note.content;
            }
        });
    }
    setPageText(): void { this.pageText = this.fullContent.substring(this.currentPage * this.pageSize, (this.currentPage + 1) * this.pageSize); }
    getPageData(event: {
        pageIndex: number;
        pageSize?: number;
    }): void {
        const previousPage = this.currentPage;
        this.pageSize = event.pageSize ?? this.pageSize;
        this.totalPages = Math.max(1, Math.ceil(this.fullContent.length / this.pageSize));
        this.currentPage = Math.max(0, Math.min(this.totalPages - 1, event.pageIndex));
        this.setPageText();
        this.selectionReady = false;
        if (this.currentPage !== previousPage) {
            this.saveReadingPosition();
        }
    }
    saveReadingPosition(): void {
        if (!this.edition)
            return;
        const offset = this.currentPage * this.pageSize;
        this.libraryService.saveReadingPosition(this.edition.id, offset).subscribe({
            error: () => console.warn('Could not save the reading position')
        });
    }
    get locations(): number[] { return Array.from({ length: this.totalPages }, (_, i) => i); }
    trackSegment(index: number): number { return index; }
    get filteredAnnotations(): Annotation[] { return this.allAnnotations.filter(item => !this.tagFilter || item.tag === this.tagFilter); }
    get segments(): ReadingSegment[] {
        const start = this.currentPage * this.pageSize;
        const end = start + this.pageText.length;
        const annotations = this.allAnnotations.filter(item => item.startOffset < end && item.endOffset > start);
        const boundaries = new Set<number>([start, end]);
        annotations.forEach(item => { boundaries.add(Math.max(start, item.startOffset)); boundaries.add(Math.min(end, item.endOffset)); });
        if (this.activeMatch) {
            boundaries.add(Math.max(start, Math.min(end, this.activeMatch.offset)));
            boundaries.add(Math.max(start, Math.min(end, this.activeMatch.offset + this.activeMatch.length)));
        }
        const points = [...boundaries].sort((a, b) => a - b);
        return points.slice(0, -1).map((point, i) => ({
            text: this.fullContent.slice(point, points[i + 1]),
            annotation: annotations.find(item => item.startOffset <= point && item.endOffset > point),
            match: !!this.activeMatch && point >= this.activeMatch.offset && point < this.activeMatch.offset + this.activeMatch.length
        }));
    }
    displayColor(color: string): string { return this.colors.find(item => item.value === color)?.swatch || (color === 'lightcoral' ? '#f2dcdc' : color); }
    excerpt(annotation: Annotation): string { return this.fullContent.slice(annotation.startOffset, annotation.endOffset); }
    annotateText(event: Event): void {
        const selection = window.getSelection();
        const container = event.currentTarget as HTMLElement;
        if (!selection || selection.isCollapsed || !selection.rangeCount)
            return;
        const range = selection.getRangeAt(0);
        if (!container.contains(range.startContainer) || !container.contains(range.endContainer))
            return;
        this.selectedText = selection.toString();
        this.selectedStart = this.annotator.getOffset(container, range.startContainer, range.startOffset) + this.currentPage * this.pageSize;
        this.selectedEnd = this.annotator.getOffset(container, range.endContainer, range.endOffset) + this.currentPage * this.pageSize;
        this.selectionReady = !!this.selectedText.trim();
    }
    annotationDialog(text: string, start: number, end: number): void {
        this.selectedText = text;
        this.selectedStart = start;
        this.selectedEnd = end;
        this.selectedAnnotation = null;
        this.draftComment = '';
        this.draftTag = '';
        this.draftColor = 'lightyellow';
        this.editorOpen = true;
        this.panel = 'annotations';
        this.showPanel = true;
        this.selectionReady = false;
    }
    edit(annotation: Annotation): void {
        this.selectedAnnotation = annotation;
        this.selectedText = this.excerpt(annotation);
        this.selectedStart = annotation.startOffset;
        this.selectedEnd = annotation.endOffset;
        this.draftComment = annotation.comment;
        this.draftTag = annotation.tag ?? '';
        this.draftColor = annotation.color;
        this.editorOpen = true;
        this.confirmDelete = false;
        this.panel = 'annotations';
        this.showPanel = true;
        this.getPageData({ pageIndex: Math.floor(annotation.startOffset / this.pageSize) });
    }
    updateAnnotation(annotation: Annotation | undefined): void { if (annotation && window.getSelection()?.isCollapsed !== false)
        this.edit(annotation); }
    saveAnnotation(): void {
        if (!this.edition)
            return;
        const annotation: AnnotationInput = {
            startOffset: this.selectedStart,
            endOffset: this.selectedEnd,
            comment: this.draftComment,
            tag: this.draftTag || null,
            color: this.draftColor
        };
        if (this.selectedAnnotation) {
            this.store.dispatch(AnnotationsActions.updateAnnotation({ id: this.selectedAnnotation.id, annotation }));
        }
        else {
            this.store.dispatch(AnnotationsActions.addAnnotation({ editionId: this.edition.id, annotation }));
        }
        this.editorOpen = false;
        this.selectionReady = false;
    }
    deleteAnnotation(): void {
        if (this.selectedAnnotation) {
            this.store.dispatch(AnnotationsActions.deleteAnnotation({ id: this.selectedAnnotation.id }));
        }
        this.editorOpen = false;
        this.confirmDelete = false;
    }
    onNoteChange(text: string): void {
        this.noteContent = text;
        this.noteStatus = 'Unsaved changes';
    }
    saveNote(): void {
        if (!this.edition)
            return;
        this.noteStatus = 'Saving…';
        this.store.dispatch(NotesActions.saveNote({ editionId: this.edition.id, content: this.noteContent }));
    }
    loadBookmarks(editionId: number): void {
        this.bookmarksService.getBookmarks(editionId).subscribe({
            next: bookmarks => this.bookmarks = bookmarks,
            error: () => this.bookmarks = []
        });
    }
    get bookmarked(): boolean {
        return this.isBookmarked(this.currentPage);
    }
    isBookmarked(location: number): boolean {
        const offset = location * this.pageSize;
        return this.bookmarks.some(bookmark => bookmark.offset === offset);
    }
    toggleBookmark(): void {
        if (!this.edition)
            return;
        const offset = this.currentPage * this.pageSize;
        const existing = this.bookmarks.find(bookmark => bookmark.offset === offset);
        if (existing) {
            this.bookmarksService.deleteBookmark(existing.id).subscribe({
                next: () => this.bookmarks = this.bookmarks.filter(bookmark => bookmark.id !== existing.id),
                error: () => this.snackBar.open('Could not remove the bookmark.', 'Close', { duration: 3000 })
            });
        }
        else {
            this.bookmarksService.addBookmark(this.edition.id, offset).subscribe({
                next: bookmark => this.bookmarks = [...this.bookmarks, bookmark],
                error: () => this.snackBar.open('Could not add the bookmark.', 'Close', { duration: 3000 })
            });
        }
    }
    toggleSearch(): void {
        if (this.showSearch && this.mode === 'read') { this.closeSearch(); return; }
        this.mode = 'read';
        this.showSearch = true;
    }
    closeSearch(): void {
        this.showSearch = false;
        this.activeMatch = null;
        this.searchToggle?.nativeElement.focus();
    }
    goToMatch(match: TextMatch | null): void {
        this.activeMatch = match;
        if (!match) return;
        this.getPageData({ pageIndex: Math.floor(match.offset / this.pageSize) });
        afterNextRender(() => {
            this.readerContent?.nativeElement.querySelector('.search-match')?.scrollIntoView({ block: 'center', behavior: 'auto' });
        }, { injector: this.injector });
    }
    loadPreferences(): void {
        this.preferencesService.getPreferences().subscribe(preferences => {
            this.font = preferences.fontFamily;
            this.fontSize = preferences.fontSize;
            this.lineHeight = preferences.lineHeight;
            this.readingWidth = preferences.readingWidth;
            this.theme = preferences.theme;
            this.showHighlights = preferences.showHighlights;
        });
    }
    savePreferences(): void {
        const preferences: ReadingPreferences = {
            fontFamily: this.font,
            fontSize: this.fontSize,
            lineHeight: this.lineHeight,
            readingWidth: this.readingWidth,
            theme: this.theme,
            showHighlights: this.showHighlights
        };
        this.preferencesService.savePreferences(preferences).subscribe({
            error: () => this.snackBar.open('Could not save your reading preferences.', 'Close', { duration: 3000 })
        });
    }
    changeFontSize(step: number): void {
        this.fontSize = this.fontSize + step;
        this.savePreferences();
    }
    setTheme(theme: string): void {
        this.theme = theme;
        this.savePreferences();
    }
    resetAppearance(): void {
        this.fontSize = 21;
        this.lineHeight = 1.85;
        this.readingWidth = 'comfortable';
        this.font = 'serif';
        this.theme = 'paper';
        this.showHighlights = true;
        this.focusMode = false;
        this.savePreferences();
    }
}
