import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Passage } from '../../models/passage';

@Component({
    selector: 'app-edition-search',
    templateUrl: './edition-search.component.html',
    styleUrls: ['./edition-search.component.css'],
    standalone: false
})
export class EditionSearchComponent implements OnChanges {
    @Input()
    content = '';
    @Input()
    title = '';
    @Input()
    language = '';
    @Output()
    openPassage = new EventEmitter<Passage>();
    @Output()
    analyzePassage = new EventEmitter<Passage>();
    query = '';
    mode = 'semantic';
    scope = 'all';
    submitted = false;
    paragraphs: Passage[] = [];
    results: Passage[] = [];
    visibleCount = 20;
    passageLength = 360;

    ngOnChanges(): void {
        this.query = '';
        this.scope = 'all';
        this.submitted = false;
        this.paragraphs = this.getParagraphs();
        this.updateResults();
    }

    getParagraphs(): Passage[] {
        const paragraphs: Passage[] = [];
        let position = 0;
        for (const text of this.content.split(/\n\s*\n/)) {
            const offset = this.content.indexOf(text, position);
            position = offset + text.length;
            if (text.trim()) {
                paragraphs.push({ text, offset });
            }
        }
        return paragraphs;
    }

    search(): void {
        this.submitted = true;
        this.updateResults();
    }

    setMode(mode: string): void {
        this.mode = mode;
        this.submitted = false;
        this.updateResults();
    }

    clearSearch(): void {
        this.query = '';
        this.submitted = false;
        this.updateResults();
    }

    updateResults(): void {
        this.visibleCount = 20;
        let paragraphs = this.paragraphs;
        if (this.scope === 'opening') {
            paragraphs = paragraphs.slice(0, 1);
        }
        if (this.submitted && this.mode === 'exact') {
            this.results = this.findExactMatches(paragraphs);
        } else {
            this.results = paragraphs.slice(0, 5).map(paragraph => this.cutPassage(paragraph, 0));
        }
    }

    findExactMatches(paragraphs: Passage[]): Passage[] {
        const query = this.query.trim().toLowerCase();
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
        return {
            text: paragraph.text.slice(start, start + this.passageLength),
            offset: paragraph.offset + start
        };
    }

    highlight(text: string): { before: string; match: string; after: string } {
        const query = this.query.trim();
        const index = text.toLowerCase().indexOf(query.toLowerCase());
        if (!query || index === -1) {
            return { before: text, match: '', after: '' };
        }
        return {
            before: text.slice(0, index),
            match: text.slice(index, index + query.length),
            after: text.slice(index + query.length)
        };
    }
}
