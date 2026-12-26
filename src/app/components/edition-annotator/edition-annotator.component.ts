import { Component, DestroyRef, ElementRef, HostListener, OnInit, ViewChild, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, filter, forkJoin, map, of, switchMap, take } from 'rxjs';
import { AppState } from '../../store/app.state';
import { selectAnnotations, selectAnnotationsError } from '../../store/annotations/annotations.selector';
import * as AnnotationsActions from '../../store/annotations/annotations.actions';
import { selectNotesState } from '../../store/notes/notes.selector';
import * as NotesActions from '../../store/notes/notes.actions';
import * as LibraryActions from '../../store/library/library.actions';
import { selectLibraryState } from '../../store/library/library.selector';
import { Edition } from '../../models/edition';
import { Annotation, AnnotationInput } from '../../models/annotation';
import { Note } from '../../models/note';
import { Bookmark } from '../../models/bookmark';
import { Passage } from '../../models/passage';
import { ReadingPreferences } from '../../models/reading-preferences';
import { EditionsService } from '../../services/editions.service';
import { PreferencesService } from '../../services/preferences.service';
import { BookmarksService } from '../../services/bookmarks.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ANNOTATION_COLORS } from '../../constants/annotation-colors';
import { ANNOTATION_TAGS } from '../../constants/annotation-tags';

interface ReadingSegment {
    text: string;
    annotation?: Annotation;
    isDraft: boolean;
    isMatch: boolean;
}

@Component({
    selector: 'app-edition-annotator', templateUrl: './edition-annotator.component.html',
    styleUrls: ['./edition-annotator.component.css'], standalone: false
})
export class EditionAnnotatorComponent implements OnInit {
    @ViewChild('readerMain')
    readerMain: ElementRef<HTMLElement> | undefined;
    edition: Edition | null = null;
    allAnnotations: Annotation[] = [];
    note: Note | undefined;
    noteContent = '';
    savedNoteContent = '';
    savingNote = false;
    annotationError: string | null = null;
    bookmarks: Bookmark[] = [];
    currentPage = 0;
    annotationToShow: number | null = null;
    pageSize = 3000;
    totalPages = 0;
    pageStarts: number[] = [0];
    pageText = '';
    fullContent = '';
    selectedText = '';
    selectedStart = 0;
    selectedEnd = 0;
    selectedAnnotation: Annotation | null = null;
    mode: 'read' | 'search' = 'read';
    panel: 'annotations' | 'notes' | 'analysis' = 'annotations';
    activePassage: Passage | null = null;
    showPanel = true;
    showBookmarks = false;
    showAppearance = false;
    focusMode = false;
    fontSize = 21;
    lineHeight = 1.85;
    readingWidth = 'comfortable';
    readingWidths = ['narrow', 'comfortable', 'wide'];
    font = 'serif';
    theme = 'paper';
    showHighlights = true;
    tagFilter = '';
    editorOpen = false;
    draftColor = 'lightpink';
    draftTag = '';
    draftComment = '';
    confirmDelete = false;
    loading = true;
    selectionReady = false;
    colors = ANNOTATION_COLORS;
    tags = ANNOTATION_TAGS;
    private destroyRef = inject(DestroyRef);

    constructor(private store: Store<AppState>, private editionsService: EditionsService, private preferencesService: PreferencesService, private bookmarksService: BookmarksService, private route: ActivatedRoute, private snackBar: MatSnackBar) { }

    ngOnInit(): void {
        this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
            const mode = params.get('mode');
            const panel = params.get('panel');
            if (mode === 'search') {
                this.openSearch();
            }
            if (mode === 'analysis') {
                this.openAnalysis();
            }
            if (panel === 'notes') {
                this.panel = panel;
                this.showPanel = true;
            }
        });
        this.loadPreferences();
        this.store.dispatch(LibraryActions.loadLibrary());
        this.route.paramMap.pipe(
            switchMap(params => {
                this.loading = true;
                const id = Number(params.get('id'));
                return forkJoin({
                    edition: this.editionsService.getEditionById(id),
                    content: this.editionsService.getEditionContent(id),
                    library: this.store.select(selectLibraryState).pipe(
                        filter(state => state.loaded || state.error !== null),
                        take(1),
                        map(state => state.items)
                    )
                }).pipe(catchError(() => of(null)));
            }),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(result => {
            this.loading = false;
            this.allAnnotations = [];
            this.bookmarks = [];
            this.noteContent = '';
            this.savedNoteContent = '';
            this.savingNote = false;
            this.note = undefined;
            this.currentPage = 0;
            this.editorOpen = false;
            this.selectionReady = false;
            this.selectedText = '';
            this.activePassage = null;
            if (!result) {
                this.edition = null;
                return;
            }
            this.edition = result.edition;
            this.fullContent = result.content;
            this.pageSize = result.edition.pageSize || 3000;
            this.buildPageStarts();
            const libraryItem = result.library.find(item => item.id === result.edition.id);
            const offsetParam = this.route.snapshot.queryParamMap.get('offset');
            const annotationParam = this.route.snapshot.queryParamMap.get('annotation');
            if (offsetParam !== null) {
                this.currentPage = this.getPageForOffset(Number(offsetParam));
            } else if (libraryItem) {
                this.currentPage = this.getPageForOffset(libraryItem.lastPosition);
            }
            if (annotationParam !== null) {
                this.annotationToShow = Number(annotationParam);
            }
            this.setPageText();
            this.saveReadingPosition();
            this.store.dispatch(AnnotationsActions.loadAnnotations({ editionId: result.edition.id }));
            this.store.dispatch(NotesActions.getNote({ editionId: result.edition.id }));
            this.loadBookmarks(result.edition.id);
        });

        this.store.select(selectAnnotations).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(items => {
            this.allAnnotations = items.filter(item => item.editionId === this.edition?.id);
            const annotationId = this.annotationToShow;
            if (annotationId !== null && this.allAnnotations.some(item => item.id === annotationId)) {
                this.annotationToShow = null;
                setTimeout(() => this.scrollToAnnotation(annotationId));
            }
        });
        this.store.select(selectAnnotationsError).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(error => {
            this.annotationError = error;
        });

        this.store.select(selectNotesState).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(state => {
            if (!this.edition) {
                return;
            }
            if (this.savingNote && !state.saving) {
                this.savingNote = false;
                if (state.error) {
                    this.snackBar.open('Could not save your note.', 'Close', { duration: 3000 });
                }
            }
            const note = state.notes.find(item => item.editionId === this.edition?.id);
            if (note && note !== this.note) {
                const hadUnsavedChanges = this.noteUnsaved;
                this.note = note;
                this.savedNoteContent = note.content;
                if (!hadUnsavedChanges) {
                    this.noteContent = note.content;
                }
            }
        });
    }

    get noteUnsaved(): boolean {
        return this.noteContent !== this.savedNoteContent;
    }

    @HostListener('window:beforeunload', ['$event'])
    warnBeforeClosing(event: BeforeUnloadEvent): void {
        if (this.noteUnsaved) {
            event.preventDefault();
        }
    }

    buildPageStarts(): void {
        this.pageStarts = [0];
        let start = 0;
        while (start + this.pageSize < this.fullContent.length) {
            let end = start + this.pageSize;
            while (end > start && !this.isSpace(this.fullContent[end - 1])) {
                end--;
            }
            if (end === start) {
                end = start + this.pageSize;
            }
            this.pageStarts.push(end);
            start = end;
        }
        this.totalPages = this.pageStarts.length;
    }

    isSpace(character: string): boolean {
        return /\s/.test(character);
    }

    getPageStart(page: number): number {
        return this.pageStarts[page];
    }

    getPageEnd(page: number): number {
        if (page + 1 < this.pageStarts.length) {
            return this.pageStarts[page + 1];
        }
        return this.fullContent.length;
    }

    getPageForOffset(offset: number): number {
        for (let page = this.pageStarts.length - 1; page > 0; page--) {
            if (this.pageStarts[page] <= offset) {
                return page;
            }
        }
        return 0;
    }

    isOffsetOnPage(offset: number, page: number): boolean {
        return offset >= this.getPageStart(page) && offset < this.getPageEnd(page);
    }

    setPageText(): void {
        const start = this.getPageStart(this.currentPage);
        const end = this.getPageEnd(this.currentPage);
        this.pageText = this.fullContent.substring(start, end);
    }

    goToPage(pageIndex: number): void {
        const previousPage = this.currentPage;
        this.currentPage = Math.max(0, Math.min(this.totalPages - 1, pageIndex));
        this.setPageText();
        this.selectionReady = false;
        if (this.currentPage !== previousPage) {
            this.saveReadingPosition();
            if (this.readerMain) {
                this.readerMain.nativeElement.scrollTop = 0;
            }
        }
    }

    scrollToAnnotation(annotationId: number): void {
        if (!this.readerMain) {
            return;
        }
        const element = this.readerMain.nativeElement.querySelector('[data-annotation-id="' + annotationId + '"]');
        if (element) {
            element.scrollIntoView({ block: 'center' });
        }
    }

    goToPart(input: HTMLInputElement): void {
        const partNumber = Number(input.value);
        if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > this.totalPages) {
            input.value = String(this.currentPage + 1);
            return;
        }
        this.goToPage(partNumber - 1);
    }

    saveReadingPosition(): void {
        if (!this.edition) {
            return;
        }
        const offset = this.getPageStart(this.currentPage);
        this.store.dispatch(LibraryActions.saveReadingPosition({ editionId: this.edition.id, offset }));
    }

    get bookmarksPanelVisible(): boolean {
        return this.showBookmarks && !this.focusMode && this.mode === 'read';
    }

    closePanel(): void {
        this.showPanel = false;
        this.editorOpen = false;
    }

    setFocusMode(on: boolean): void {
        this.focusMode = on;
        if (on) {
            this.editorOpen = false;
        }
    }

    togglePanel(): void {
        if (this.showPanel) {
            this.closePanel();
        } else {
            this.showPanel = true;
        }
    }

    get studyPanelVisible(): boolean {
        return this.showPanel && !this.focusMode && this.mode === 'read';
    }

    trackSegment(index: number): number {
        return index;
    }

    get filteredAnnotations(): Annotation[] {
        if (!this.tagFilter) {
            return this.allAnnotations;
        }
        return this.allAnnotations.filter(item => item.tag === this.tagFilter);
    }

    get segments(): ReadingSegment[] {
        const start = this.getPageStart(this.currentPage);
        const end = start + this.pageText.length;
        const annotations = this.allAnnotations.filter(item => item.startOffset < end && item.endOffset > start);

        const boundaries = new Set<number>([start, end]);
        for (const item of annotations) {
            boundaries.add(Math.max(start, item.startOffset));
            boundaries.add(Math.min(end, item.endOffset));
        }
        if (this.draftOpen) {
            boundaries.add(Math.min(end, Math.max(start, this.selectedStart)));
            boundaries.add(Math.min(end, Math.max(start, this.selectedEnd)));
        }
        if (this.activePassage) {
            boundaries.add(Math.min(end, Math.max(start, this.activePassage.offset)));
            boundaries.add(Math.min(end, Math.max(start, this.activePassage.endOffset)));
        }
        const points = [...boundaries].sort((a, b) => a - b);

        const segments: ReadingSegment[] = [];
        for (let i = 0; i < points.length - 1; i++) {
            const point = points[i];
            segments.push({
                text: this.fullContent.slice(point, points[i + 1]),
                annotation: annotations.find(item => item.startOffset <= point && item.endOffset > point),
                isDraft: this.draftOpen && this.selectedStart <= point && this.selectedEnd > point,
                isMatch: this.isInActivePassage(point)
            });
        }
        return segments;
    }

    isInActivePassage(offset: number): boolean {
        if (!this.activePassage) {
            return false;
        }
        return offset >= this.activePassage.offset && offset < this.activePassage.endOffset;
    }

    get analysisPassage(): Passage {
        if (this.selectedText) {
            return this.getPassage(this.selectedStart, this.selectedEnd);
        }
        if (this.activePassage) {
            return this.getPassage(this.activePassage.offset, this.activePassage.endOffset);
        }
        const firstParagraph = this.pageText.trim().split(/\n\s*\n/)[0];
        const start = this.getPageStart(this.currentPage) + this.pageText.indexOf(firstParagraph);
        return this.getPassage(start, start + firstParagraph.length);
    }

    getPassage(offset: number, endOffset: number): Passage {
        return { text: this.fullContent.slice(offset, endOffset), offset, endOffset };
    }

    openSearch(): void {
        this.mode = 'search';
        this.focusMode = false;
        this.showAppearance = false;
        this.selectionReady = false;
        if (this.readerMain) {
            this.readerMain.nativeElement.scrollTop = 0;
        }
    }

    openAnalysis(): void {
        this.mode = 'read';
        this.panel = 'analysis';
        this.showPanel = true;
        this.focusMode = false;
        this.showAppearance = false;
        this.selectionReady = false;
    }

    openPassage(passage: Passage): void {
        this.activePassage = passage;
        this.selectedText = '';
        this.editorOpen = false;
        this.mode = 'read';
        this.goToPage(this.getPageForOffset(passage.offset));
        setTimeout(() => this.scrollToActivePassage());
    }

    scrollToActivePassage(): void {
        if (!this.readerMain) {
            return;
        }
        const element = this.readerMain.nativeElement.querySelector('.search-match');
        if (element) {
            element.scrollIntoView({ block: 'center' });
        }
    }

    analyzePassage(passage: Passage): void {
        this.openPassage(passage);
        this.openAnalysis();
    }

    addAnalysisToNote(text: string): void {
        if (this.noteContent) {
            this.noteContent += '\n\n';
        }
        this.noteContent += text;
    }

    get draftOpen(): boolean {
        return this.editorOpen && this.selectedAnnotation === null;
    }

    segmentColor(segment: ReadingSegment): string | null {
        if (segment.isDraft) {
            return this.displayColor(this.draftColor);
        }
        const isBeingEdited = this.editorOpen && this.selectedAnnotation !== null && segment.annotation?.id === this.selectedAnnotation.id;
        if (isBeingEdited) {
            return this.displayColor(this.draftColor);
        }
        if (this.showHighlights && segment.annotation) {
            return this.displayColor(segment.annotation.color);
        }
        return null;
    }

    displayColor(color: string): string {
        const knownColor = this.colors.find(item => item.value === color);
        if (knownColor) {
            return knownColor.swatch;
        }
        
        return color;
    }

    excerpt(annotation: Annotation): string {
        return this.fullContent.slice(annotation.startOffset, annotation.endOffset);
    }

    annotateText(event: Event): void {
        this.selectionReady = false;
        if (this.editorOpen) {
            return;
        }
        const selection = window.getSelection();
        const container = event.currentTarget as HTMLElement;
        if (!selection || selection.isCollapsed || !selection.rangeCount) {
            return;
        }
        const range = selection.getRangeAt(0);
        if (!container.contains(range.startContainer) || !container.contains(range.endContainer)) {
            return;
        }
        const pageStart = this.getPageStart(this.currentPage);
        this.selectedText = selection.toString();
        this.selectedStart = this.getOffset(container, range.startContainer, range.startOffset) + pageStart;
        this.selectedEnd = this.getOffset(container, range.endContainer, range.endOffset) + pageStart;
        this.selectionReady = !!this.selectedText.trim();
    }

    private getOffset(root: Node, node: Node, offset: number): number {
        let chars = 0;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const current = walker.currentNode;
            if (current === node) {
                return chars + offset;
            }
            chars += current.textContent?.length ?? 0;
        }
        return chars;
    }

    openNewAnnotation(): void {
        this.selectedAnnotation = null;
        this.draftComment = '';
        this.draftTag = '';
        this.draftColor = 'lightpink';
        this.editorOpen = true;
        this.panel = 'annotations';
        this.showPanel = true;
        this.selectionReady = false;
        window.getSelection()?.removeAllRanges();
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
        this.goToPage(this.getPageForOffset(annotation.startOffset));
    }

    onHighlightClick(annotation: Annotation | undefined): void {
        if (!annotation || this.editorOpen) {
            return;
        }
        const selection = window.getSelection();
        const isSelectingText = selection !== null && !selection.isCollapsed;
        if (isSelectingText) {
            return;
        }
        this.edit(annotation);
    }

    saveAnnotation(): void {
        if (!this.edition) {
            return;
        }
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

    saveNote(): void {
        if (!this.edition) {
            return;
        }
        this.savingNote = true;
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

    get sortedBookmarks(): Bookmark[] {
        return [...this.bookmarks].sort((a, b) => a.offset - b.offset);
    }

    bookmarkPage(bookmark: Bookmark): number {
        return this.getPageForOffset(bookmark.offset);
    }

    bookmarkPreview(bookmark: Bookmark): string {
        const start = this.getPageStart(this.bookmarkPage(bookmark));
        const text = this.fullContent.slice(start, start + 80);
        return text.replace(/\s+/g, ' ').trim();
    }

    isBookmarked(page: number): boolean {
        return this.bookmarks.some(bookmark => this.isOffsetOnPage(bookmark.offset, page));
    }

    toggleBookmark(): void {
        if (!this.edition) {
            return;
        }
        const offset = this.getPageStart(this.currentPage);
        const existing = this.bookmarks.find(bookmark => this.isOffsetOnPage(bookmark.offset, this.currentPage));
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
