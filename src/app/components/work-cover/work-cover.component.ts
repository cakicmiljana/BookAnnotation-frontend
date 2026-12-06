import { Component, Input } from '@angular/core';
@Component({
    selector: 'app-work-cover',
    templateUrl: './work-cover.component.html',
    styleUrls: ['./work-cover.component.css'],
    standalone: false
})
export class WorkCoverComponent {
    private currentWorkId: number | null | undefined;
    failed = false;
    @Input()
    set workId(value: number | null | undefined) { this.currentWorkId = value; this.failed = false; }
    get workId(): number | null | undefined { return this.currentWorkId; }
    @Input()
    title: string | null | undefined = '';
    @Input()
    author: string | null | undefined = '';
}
