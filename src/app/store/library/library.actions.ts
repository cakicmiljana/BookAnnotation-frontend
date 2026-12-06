import { createAction, props } from "@ngrx/store";
import { LibraryItem } from "src/app/models/library-item";

export const loadLibrary = createAction("Load Library");
export const loadLibrarySuccess = createAction("Load Library Success", props<{ items: LibraryItem[] }>());
export const loadLibraryFailure = createAction("Load Library Failure", props<{ error: string }>());

export const addToLibrary = createAction("Add To Library", props<{ editionId: number }>());
export const addToLibrarySuccess = createAction("Add To Library Success", props<{ item: LibraryItem }>());
export const addToLibraryFailure = createAction("Add To Library Failure", props<{ error: string }>());

export const removeFromLibrary = createAction("Remove From Library", props<{ editionId: number }>());
export const removeFromLibrarySuccess = createAction("Remove From Library Success", props<{ editionId: number }>());
export const removeFromLibraryFailure = createAction("Remove From Library Failure", props<{ error: string }>());

export const saveReadingPosition = createAction("Save Reading Position", props<{ editionId: number; offset: number }>());
export const saveReadingPositionSuccess = createAction("Save Reading Position Success", props<{ item: LibraryItem }>());
export const saveReadingPositionFailure = createAction("Save Reading Position Failure", props<{ error: string }>());
