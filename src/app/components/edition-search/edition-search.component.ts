import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { Passage } from '../../models/passage';
import { SearchService } from '../../services/search.service';

@Component({
    selector: 'app-edition-search',
    templateUrl: './edition-search.component.html',
    styleUrls: ['./edition-search.component.css'],
    standalone: false
})
export class EditionSearchComponent implements OnChanges, OnDestroy {
    @Input()
    editionId = 0;
    @Input()
    content = '';
    @Input()
    title = '';
    @Input()
    language = '';
    @Input()
    indexingStatus = '';
    @Output()
    openPassage = new EventEmitter<Passage>();
    @Output()
    analyzePassage = new EventEmitter<Passage>();
    query = '';
    submittedQuery = '';
    mode = 'semantic';
    scope = 'all';
    submitted = false;
    loading = false;
    error = '';
    paragraphs: Passage[] = [];
    results: Passage[] = [];
    visibleCount = 20;
    passageLength = 360;
    semanticLimit = 10;
    private request: Subscription | null = null;

    constructor(private searchService: SearchService) { }

    ngOnChanges(): void {
        this.query = '';
        this.scope = 'all';
        this.paragraphs = this.getParagraphs();
        this.resetResults();
    }

    ngOnDestroy(): void {
        this.request?.unsubscribe();
    }

    getParagraphs(): Passage[] {
        const paragraphs: Passage[] = [];
        let position = 0;
        for (const text of this.content.split(/\n\s*\n/)) {
            const offset = this.content.indexOf(text, position);
            position = offset + text.length;
            if (text.trim()) {
                paragraphs.push({ text, offset, endOffset: position });
            }
        }
        return paragraphs;
    }

    resetResults(): void {
        this.request?.unsubscribe();
        this.submitted = false;
        this.loading = false;
        this.error = '';
        this.results = [];
        this.visibleCount = 20;
    }

    search(): void {
        const query = this.query.trim();
        if (!query) {
            return;
        }
        this.resetResults();
        this.submitted = true;
        this.submittedQuery = query;
        if (this.mode === 'semantic') {
            this.searchByMeaning();
        } else {
            this.results = this.findExactMatches();
        }
    }

    searchByMeaning(): void {
        this.loading = true;
        this.request = this.searchService.searchByMeaning(this.editionId, this.submittedQuery, this.semanticLimit).subscribe({
            next: response => {
                this.loading = false;
                this.results = response.results;
            },
            error: (error: HttpErrorResponse) => {
                this.loading = false;
                this.error = this.getErrorMessage(error.status);
            }
        });
    }

    getErrorMessage(status: number): string {
        if (status === 409 && this.indexingStatus === 'failed') {
            return 'This edition could not be prepared for semantic search. You can still search for exact text.';
        }
        if (status === 409) {
            return 'This edition is still being prepared for semantic search. Try again in a few minutes, or search for exact text.';
        }
        if (status === 429) {
            return 'Too many searches in a short time. Wait a minute and try again.';
        }
        return 'Semantic search is unavailable right now. Try again later, or search for exact text.';
    }

    setMode(mode: string): void {
        this.mode = mode;
        this.resetResults();
    }

    changeScope(): void {
        if (this.submitted) {
            this.search();
        }
    }

    clearSearch(): void {
        this.query = '';
        this.resetResults();
    }

    findExactMatches(): Passage[] {
        let paragraphs = this.paragraphs;
        if (this.scope === 'opening') {
            paragraphs = paragraphs.slice(0, 1);
        }
        const query = this.submittedQuery.toLowerCase();
        const matches: Passage[] = [];
        for (const paragraph of paragraphs) {
            const index = paragraph.text.toLowerCase().indexOf(query);
            if (index === -1) {
                continue;
            }
            let start = 0;
            if (index + query.length > this.passageLength) {
                start = paragraph.text.lastIndexOf(' ', index - 100) + 1;
            }
            matches.push(this.cutPassage(paragraph, start));
        }
        return matches;
    }

    cutPassage(paragraph: Passage, start: number): Passage {
        const text = paragraph.text.slice(start, start + this.passageLength);
        const offset = paragraph.offset + start;
        return { text, offset, endOffset: offset + text.length };
    }

    highlight(text: string): { before: string; match: string; after: string } {
        const index = text.toLowerCase().indexOf(this.submittedQuery.toLowerCase());
        if (this.mode === 'semantic' || index === -1) {
            return { before: text, match: '', after: '' };
        }
        const end = index + this.submittedQuery.length;
        return {
            before: text.slice(0, index),
            match: text.slice(index, end),
            after: text.slice(end)
        };
    }
}
