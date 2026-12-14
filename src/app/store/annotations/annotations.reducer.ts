import { createReducer, on } from "@ngrx/store";
import * as AnnotationsActions from "./annotations.actions";
import * as UsersActions from "../users/users.action";
import { adapter, initialAnnotationsState } from "./annotations.state";

export const annotationsReducer = createReducer(
  initialAnnotationsState,

  on(AnnotationsActions.loadAnnotations, (state) =>
    adapter.removeAll({ ...state, loading: true, error: null })
  ),
  on(AnnotationsActions.loadAnnotationsSuccess, (state, { annotations }) =>
    adapter.setAll(annotations, { ...state, loading: false })
  ),
  on(AnnotationsActions.addAnnotationSuccess, (state, { annotation }) =>
    adapter.addOne(annotation, { ...state, error: null })
  ),
  on(AnnotationsActions.updateAnnotationSuccess, (state, { annotation }) =>
    adapter.upsertOne(annotation, { ...state, error: null })
  ),
  on(AnnotationsActions.deleteAnnotationSuccess, (state, { id }) =>
    adapter.removeOne(id, { ...state, error: null })
  ),
  on(
    AnnotationsActions.loadAnnotationsFailure,
    AnnotationsActions.addAnnotationFailure,
    AnnotationsActions.updateAnnotationFailure,
    AnnotationsActions.deleteAnnotationFailure,
    (state, { error }) => ({
      ...state,
      loading: false,
      error
    })
  ),
  on(UsersActions.logout, () => initialAnnotationsState)
);
