import { Component, EventEmitter, Input, Output } from '@angular/core';
@Component({
    selector: 'app-empty-state',
    templateUrl: './empty-state.component.html',
    styleUrls: ['./empty-state.component.css'],
    standalone: false
})
export class EmptyStateComponent {
    @Input()
    icon = 'menu_book';
    @Input()
    title = 'Nothing here yet';
    @Input()
    message = '';
    @Input()
    action = '';
    @Output()
    actionClick = new EventEmitter<void>();
}
