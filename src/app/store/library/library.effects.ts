import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { Store } from "@ngrx/store";
import { switchMap, mergeMap, map, catchError, of, filter, withLatestFrom } from "rxjs";
import * as LibraryActions from "./library.actions";
import { selectLibraryLoaded } from "./library.selector";
import { LibraryService } from "src/app/services/library.service";

@Injectable()
export class LibraryEffects {
  loadLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryActions.loadLibrary),
      withLatestFrom(this.store.select(selectLibraryLoaded)),
      filter(([, loaded]) => !loaded),
      switchMap(() =>
        this.libraryService.getLibrary().pipe(
          map(items => LibraryActions.loadLibrarySuccess({ items })),
          catchError(() => of(LibraryActions.loadLibraryFailure({ error: 'Could not load your library' })))
        )
      )
    )
  );

  addToLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryActions.addToLibrary),
      mergeMap(({ editionId }) =>
        this.libraryService.addToLibrary(editionId).pipe(
          map(item => LibraryActions.addToLibrarySuccess({ item })),
          catchError(() => of(LibraryActions.addToLibraryFailure({ error: 'Could not add the book to your library.' })))
        )
      )
    )
  );

  removeFromLibrary$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryActions.removeFromLibrary),
      mergeMap(({ editionId }) =>
        this.libraryService.removeFromLibrary(editionId).pipe(
          map(() => LibraryActions.removeFromLibrarySuccess({ editionId })),
          catchError(() => of(LibraryActions.removeFromLibraryFailure({ error: 'Could not remove the book from your library.' })))
        )
      )
    )
  );

  saveReadingPosition$ = createEffect(() =>
    this.actions$.pipe(
      ofType(LibraryActions.saveReadingPosition),
      switchMap(({ editionId, offset }) =>
        this.libraryService.saveReadingPosition(editionId, offset).pipe(
          map(item => LibraryActions.saveReadingPositionSuccess({ item })),
          catchError(() => of(LibraryActions.saveReadingPositionFailure({ error: 'Could not save the reading position' })))
        )
      )
    )
  );

  constructor(private actions$: Actions, private store: Store, private libraryService: LibraryService) {}
}
