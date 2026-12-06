import { Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { catchError, map, mergeMap, of } from "rxjs";
import * as EditionsActions from './editions.action';
import { EditionsService } from "src/app/services/editions.service";
import { WorksService } from "src/app/services/works.service";

@Injectable()
export class EditionsEffects {
    loadEdition$ = createEffect(() =>
    this.actions$.pipe(
        ofType(EditionsActions.loadEdition),
        mergeMap(({ id }) =>
        this.editionsService.getEditionById(id).pipe(
            map((edition) => EditionsActions.loadEditionSuccess({ edition })),
            catchError(() => of(EditionsActions.loadEditionFailure({ id, error: 'Could not load the edition' })))
        )
        )
    ));

    loadEditionsOfWork$ = createEffect(() =>
    this.actions$.pipe(
        ofType(EditionsActions.loadEditionsOfWork),
        mergeMap(({ workId }) =>
        this.worksService.getEditionsOfWork(workId).pipe(
            map((editions) => EditionsActions.loadEditionsOfWorkSuccess({ workId, editions })),
            catchError(() => of(EditionsActions.loadEditionsOfWorkFailure({ workId, error: 'Could not load the editions' })))
        )
        )
    ));

    constructor(private actions$: Actions, private editionsService: EditionsService, private worksService: WorksService)
    {}
}
