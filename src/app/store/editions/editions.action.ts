import { createAction, props } from "@ngrx/store";
import { Edition } from "src/app/models/edition";

export const loadEdition = createAction("Load Edition", props<{ id: number }>());
export const loadEditionSuccess = createAction("Load Edition Success", props<{ edition: Edition }>());
export const loadEditionFailure = createAction("Load Edition Failure", props<{ id: number; error: string }>());

export const loadEditionsOfWork = createAction("Load Editions Of Work", props<{ workId: number }>());
export const loadEditionsOfWorkSuccess = createAction("Load Editions Of Work Success", props<{ workId: number; editions: Edition[] }>());
export const loadEditionsOfWorkFailure = createAction("Load Editions Of Work Failure", props<{ workId: number; error: string }>());

export const uploadEdition = createAction("Upload Edition", props<{ edition: Edition }>());
export const uploadEditionSuccess = createAction("Upload Edition Success", props<{ edition: Edition }>());
export const uploadEditionFailure = createAction("Upload Edition Failure", props<{ error: string }>());
