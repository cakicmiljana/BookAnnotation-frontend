import { Component, Input } from '@angular/core';
import { Work } from 'src/app/models/work';
@Component({
    selector: 'app-work-preview',
    templateUrl: './work-preview.component.html',
    styleUrls: ['../edition-preview/edition-preview.component.css'],
    standalone: false
})
export class WorkPreviewComponent {
    @Input()
    work!: Work;
    @Input()
    compact = false;
}
