import { HttpErrorResponse } from '@angular/common/http';
import { Component, EventEmitter, Input, OnChanges, OnDestroy, Output } from '@angular/core';
import { Subscription } from 'rxjs';
import { ANALYSIS_LENSES } from '../../constants/analysis-lenses';
import { Analysis, AnalysisRequest, FollowUp } from '../../models/analysis';
import { AnalysisService } from '../../services/analysis.service';

@Component({
    selector: 'app-passage-analysis',
    templateUrl: './passage-analysis.component.html',
    styleUrls: ['./passage-analysis.component.css'],
    standalone: false
})
export class PassageAnalysisComponent implements OnChanges, OnDestroy {
    @Input()
    editionId = 0;
    @Input()
    passage = '';
    @Input()
    startOffset = 0;
    @Input()
    endOffset = 0;
    @Input()
    bookTitle = '';
    @Output()
    saveToNotes = new EventEmitter<string>();
    lenses = ANALYSIS_LENSES;
    lens = 'meaning';
    maxPassageLength = 4000;
    analysis: Analysis | null = null;
    loading = false;
    error = '';
    saved = false;
    followUps: FollowUp[] = [];
    followUpQuestion = '';
    followUpLoading = false;
    followUpError = '';
    private analysisRequest: Subscription | null = null;
    private followUpRequest: Subscription | null = null;

    constructor(private analysisService: AnalysisService) { }

    ngOnChanges(): void {
        this.reset();
    }

    ngOnDestroy(): void {
        this.analysisRequest?.unsubscribe();
        this.followUpRequest?.unsubscribe();
    }

    get passageTooLong(): boolean {
        return this.passage.length > this.maxPassageLength;
    }

    get canAnalyze(): boolean {
        return this.passage.trim() !== '' && !this.passageTooLong && !this.loading;
    }

    reset(): void {
        this.analysisRequest?.unsubscribe();
        this.followUpRequest?.unsubscribe();
        this.analysis = null;
        this.loading = false;
        this.error = '';
        this.saved = false;
        this.followUps = [];
        this.followUpQuestion = '';
        this.followUpLoading = false;
        this.followUpError = '';
    }

    selectLens(lens: string): void {
        if (lens === this.lens) {
            return;
        }
        this.lens = lens;
        this.reset();
    }

    getRequest(): AnalysisRequest {
        return {
            editionId: this.editionId,
            startOffset: this.startOffset,
            endOffset: this.endOffset,
            lens: this.lens
        };
    }

    analyze(): void {
        if (!this.canAnalyze) {
            return;
        }
        this.reset();
        this.loading = true;
        this.analysisRequest = this.analysisService.analyze(this.getRequest()).subscribe({
            next: analysis => {
                this.loading = false;
                this.analysis = analysis;
            },
            error: (error: HttpErrorResponse) => {
                this.loading = false;
                this.error = this.getErrorMessage(error.status);
            }
        });
    }

    askFollowUp(): void {
        const question = this.followUpQuestion.trim();
        if (!this.analysis || !question || this.followUpLoading) {
            return;
        }
        this.followUpLoading = true;
        this.followUpError = '';
        const request = {
            ...this.getRequest(),
            previousInterpretation: this.analysis.interpretation,
            question
        };
        this.followUpRequest = this.analysisService.askFollowUp(request).subscribe({
            next: response => {
                this.followUpLoading = false;
                this.followUpQuestion = '';
                this.followUps.push({ question, answer: response.answer });
            },
            error: (error: HttpErrorResponse) => {
                this.followUpLoading = false;
                this.followUpError = this.getErrorMessage(error.status);
            }
        });
    }

    getErrorMessage(status: number): string {
        if (status === 429) {
            return 'Too many requests in a short time. Wait a minute and try again.';
        }
        return 'The analysis is unavailable right now. Try again later.';
    }

    save(): void {
        if (!this.analysis) {
            return;
        }
        const lens = this.lenses.find(item => item.value === this.lens);
        const lines = [
            '[AI analysis · ' + lens?.question + ']',
            this.analysis.title,
            '',
            this.analysis.interpretation,
            '',
            'Themes: ' + this.analysis.themes.join(', '),
            'Quote: “' + this.analysis.quote + '”'
        ];
        this.saveToNotes.emit(lines.join('\n'));
        this.saved = true;
    }
}
