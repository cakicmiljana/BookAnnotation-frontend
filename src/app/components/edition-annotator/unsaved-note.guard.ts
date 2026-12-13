import { CanDeactivateFn } from '@angular/router';
import { EditionAnnotatorComponent } from './edition-annotator.component';

export const unsavedNoteGuard: CanDeactivateFn<EditionAnnotatorComponent> = (component) => {
    if (!component.noteUnsaved) {
        return true;
    }
    return window.confirm('Your book note has unsaved changes. Leave this page without saving?');
};
