import { Component, DestroyRef, inject, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { filter, take } from 'rxjs';
import { Edition } from 'src/app/models/edition';
import { AppState } from 'src/app/store/app.state';
import * as LibraryActions from 'src/app/store/library/library.actions';
import { selectIsInLibrary } from 'src/app/store/library/library.selector';
import * as EditionsActions from 'src/app/store/editions/editions.action';
import { selectEditionById, selectEditionsOfWork } from 'src/app/store/editions/editions.selector';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { VersionUploadComponent } from '../version-upload/version-upload.component';
@Component({
    selector: 'app-edition-viewer',
    templateUrl: './edition-viewer.component.html',
    styleUrls: ['./edition-viewer.component.css'],
    standalone: false
})
export class EditionViewerComponent {
    tab = 'about';
    loadError = false;
    @Input()
    edition: Edition | null = null;
    versions: Edition[] | null = null;
    routerId: string | null = "";
    editionId: number | null = null;
    inLibrary = false;
    dialog = inject(MatDialog);
    private destroyRef = inject(DestroyRef);
    constructor(private store: Store<AppState>, private actions$: Actions, private route: ActivatedRoute, private snackBar: MatSnackBar) {
    }
    ngOnInit(): void {
        this.store.dispatch(LibraryActions.loadLibrary());
        this.actions$.pipe(
            ofType(LibraryActions.addToLibraryFailure, LibraryActions.removeFromLibraryFailure),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(({ error }) => {
            this.snackBar.open(error, 'Close', { duration: 3000 });
        });
        const workId = this.route.snapshot.paramMap.get("workId");
        if (workId) {
            this.loadWork(Number(workId));
            return;
        }
        this.routerId = this.route.snapshot.paramMap.get("id");
        if (this.routerId) {
            this.editionId = Number(this.routerId.replace(/^:/, ''));
        }
        if (this.editionId) {
            this.loadEdition(this.editionId);
            this.checkLibrary(this.editionId);
        }
    }
    
    private loadEdition(id: number): void {
        this.actions$.pipe(
            ofType(EditionsActions.loadEditionFailure),
            filter(action => action.id === id),
            take(1),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(() => this.loadError = true);

        this.watchEdition(id);
        this.store.dispatch(EditionsActions.loadEdition({ id }));
    }

    private watchEdition(id: number): void {
        this.store.select(selectEditionById(id))
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(edition => {
                if (!edition) {
                    return;
                }
                const isFirstLoad = this.edition === null;
                this.edition = edition;
                if (isFirstLoad) {
                    this.loadVersions(edition.workId);
                }
            });
    }
    
    private loadWork(workId: number): void {
        this.actions$.pipe(
            ofType(EditionsActions.loadEditionsOfWorkFailure),
            filter(action => action.workId === workId),
            take(1),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(() => this.loadError = true);

        this.actions$.pipe(
            ofType(EditionsActions.loadEditionsOfWorkSuccess),
            filter(action => action.workId === workId),
            take(1),
            takeUntilDestroyed(this.destroyRef)
        ).subscribe(({ editions }) => {
            if (editions.length === 0) {
                this.loadError = true;
                return;
            }
            let firstEdition = editions[0];
            for (const edition of editions) {
                if (edition.language === edition.work.originalLanguage) {
                    firstEdition = edition;
                    break;
                }
            }
            this.edition = firstEdition;
            this.editionId = firstEdition.id;
            this.watchEdition(firstEdition.id);
            this.checkLibrary(firstEdition.id);
        });

        this.loadVersions(workId);
    }

    private loadVersions(workId: number): void {
        this.store.select(selectEditionsOfWork(workId))
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(editions => this.versions = editions);
        this.store.dispatch(EditionsActions.loadEditionsOfWork({ workId }));
    }

    private checkLibrary(editionId: number): void {
        this.store.select(selectIsInLibrary(editionId))
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(inLibrary => this.inLibrary = inLibrary);
    }

    toggleLibrary(): void {
        if (!this.edition)
            return;
        if (this.inLibrary) {
            this.store.dispatch(LibraryActions.removeFromLibrary({ editionId: this.edition.id }));
        }
        else {
            this.store.dispatch(LibraryActions.addToLibrary({ editionId: this.edition.id }));
        }
    }

    openVersionUploadDialog() {
        const dialogRef = this.dialog.open(VersionUploadComponent, {
            width: '560px',
            data: {
                workId: this.edition?.workId,
                title: this.edition?.work.title,
                author: this.edition?.work.author,
                language: this.edition?.language
            }
        });
        dialogRef.componentInstance.versionUploaded.subscribe(() => {
            dialogRef.close();
        });
    }
}
