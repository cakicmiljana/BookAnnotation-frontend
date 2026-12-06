import { createFeatureSelector, createSelector } from "@ngrx/store";
import { LibraryState } from "./library.state";

export const selectLibraryState = createFeatureSelector<LibraryState>("library");

export const selectLibrary = createSelector(
  selectLibraryState,
  (state) => state.items
);

export const selectLibraryLoaded = createSelector(
  selectLibraryState,
  (state) => state.loaded
);

export const selectLibraryError = createSelector(
  selectLibraryState,
  (state) => state.error
);

export const selectLibraryItem = (editionId: number) =>
  createSelector(
    selectLibrary,
    (items) => items.find(item => item.id === editionId)
  );

export const selectIsInLibrary = (editionId: number) =>
  createSelector(
    selectLibrary,
    (items) => items.some(item => item.id === editionId)
  );
