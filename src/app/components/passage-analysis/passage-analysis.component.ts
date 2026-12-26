import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';

@Component({
    selector: 'app-passage-analysis',
    templateUrl: './passage-analysis.component.html',
    styleUrls: ['./passage-analysis.component.css'],
    standalone: false
})
export class PassageAnalysisComponent implements OnChanges {
    @Input()
    passage = '';
    @Input()
    bookTitle = '';
    @Output()
    saveToNotes = new EventEmitter<string>();
    lens = 'Close reading';
    lenses = ['Close reading', 'Themes', 'Imagery', 'Symbolism', 'Narrative voice'];
    example = 'The passage invites us to notice the distance between what is observed and what is understood. Its images can be read as a meeting point between the external world and the narrator’s inner life.';
    generated = false;
    followUp = '';
    followUpSent = false;
    saved = false;

    ngOnChanges(): void {
        this.generated = false;
        this.saved = false;
        this.followUp = '';
        this.followUpSent = false;
    }

    selectLens(lens: string): void {
        this.lens = lens;
        this.generated = false;
        this.saved = false;
    }

    analyze(): void {
        this.generated = true;
        this.saved = false;
    }

    save(): void {
        this.saveToNotes.emit('[Illustrative AI analysis · ' + this.lens + ']\n' + this.example);
        this.saved = true;
    }
}
