import { createReducer, on } from "@ngrx/store";
import * as EditionsActions from "./editions.action";
import { initialState, adapter } from "./editions.state";

export const editionsReducer = createReducer(
  initialState,

  on(EditionsActions.loadEditionSuccess, (state, { edition }) => {
    const onlySameWork = adapter.removeMany(existing => existing.workId !== edition.workId, state);
    return adapter.upsertOne(edition, onlySameWork);
  }),

  on(EditionsActions.loadEditionsOfWorkSuccess, (state, { editions }) =>
    adapter.setAll(editions, state)
  ),

  on(EditionsActions.uploadEditionSuccess, (state, { edition }) =>
    adapter.addOne(edition, state)
  )
);