import { createFeatureSelector, createSelector } from "@ngrx/store";
import { EditionsState, adapter } from "./editions.state";

export const selectEditionsState =
    createFeatureSelector<EditionsState>("editions");

export const {
    selectEntities: selectEditionEntities,
    selectAll: selectAllEditions
} = adapter.getSelectors(selectEditionsState);

export const selectEditionById = (id: number) =>
    createSelector(
        selectEditionEntities,
        (entities) => entities[id]
    );
export const selectEditionsOfWork = (workId: number) =>
    createSelector(
        selectAllEditions,
        (editions) => editions.filter(edition => edition.workId === workId)
    );
