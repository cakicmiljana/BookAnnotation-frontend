import { Component, Input } from '@angular/core';
import { Edition } from 'src/app/models/edition';
@Component({
    selector: 'app-edition-preview',
    templateUrl: './edition-preview.component.html',
    styleUrls: ['./edition-preview.component.css'],
    standalone: false
})
export class EditionPreviewComponent {
    @Input()
    edition: Edition | null | undefined = null;
    @Input()
    compact = false;
}
