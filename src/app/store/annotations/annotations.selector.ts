import { createFeatureSelector, createSelector } from "@ngrx/store";
import { AnnotationsState, adapter } from "./annotations.state";

export const selectAnnotationsState =
  createFeatureSelector<AnnotationsState>("annotations");

export const {
  selectAll: selectAnnotations
} = adapter.getSelectors(selectAnnotationsState);

export const selectAnnotationsError = createSelector(
  selectAnnotationsState,
  (state) => state.error
);
