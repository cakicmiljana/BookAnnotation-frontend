import { Component, EventEmitter, inject, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AccountComponent } from '../account/account.component';
@Component({
    selector: 'app-menu-toolbar',
    templateUrl: './menu-toolbar.component.html',
    styleUrls: ['./menu-toolbar.component.css'],
    standalone: false
})
export class MenuToolbarComponent {
    @Output()
    logoutEvent: EventEmitter<void> = new EventEmitter<void>();
    dialog = inject(MatDialog);

    logout() {
        this.logoutEvent.emit();
    }
    
    openAccountDialog() {
        this.dialog.open(AccountComponent, {
            width: '400px',
            position: { top: '70px', right: '20px' },
            panelClass: 'account-dialog', // custom class
            hasBackdrop: true,
            backdropClass: 'custom-backdrop'
        });
    }
}
