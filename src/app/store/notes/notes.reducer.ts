import { createReducer, on } from "@ngrx/store";
import * as NotesActions from "./notes.actions";
import * as UsersActions from "../users/users.action";
import { initialNotesState } from "./notes.state";

export const notesReducer = createReducer(
  initialNotesState,

  on(NotesActions.getNote, (state) => ({
    ...state,
    notes: [],
    loading: true,
    error: null
  })),

  on(NotesActions.getNoteSuccess, (state, { note }) => ({
    ...state,
    notes: note ? [note] : [],
    loading: false
  })),

  on(NotesActions.saveNote, (state) => ({
    ...state,
    saving: true,
    error: null
  })),

  on(NotesActions.saveNoteSuccess, (state, { note }) => ({
    ...state,
    notes: [note],
    saving: false
  })),

  on(NotesActions.getNoteFailure, NotesActions.saveNoteFailure, (state, { error }) => ({
    ...state,
    loading: false,
    saving: false,
    error
  })),

  on(UsersActions.logout, () => initialNotesState)
);
