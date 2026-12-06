import { createReducer, on } from "@ngrx/store";
import * as LibraryActions from "./library.actions";
import * as UsersActions from "../users/users.action";
import { initialLibraryState } from "./library.state";
import { LibraryItem } from "src/app/models/library-item";

function sortLibrary(items: LibraryItem[]): LibraryItem[] {
  return [...items].sort((a, b) => {
    if (a.lastOpenedAt && b.lastOpenedAt) {
      return b.lastOpenedAt.localeCompare(a.lastOpenedAt);
    }
    if (a.lastOpenedAt) {
      return -1;
    }
    if (b.lastOpenedAt) {
      return 1;
    }
    return b.addedAt.localeCompare(a.addedAt);
  });
}

function putItem(items: LibraryItem[], item: LibraryItem): LibraryItem[] {
  const otherItems = items.filter(i => i.id !== item.id);
  return sortLibrary([...otherItems, item]);
}

export const libraryReducer = createReducer(
  initialLibraryState,

  on(LibraryActions.loadLibrary, (state) => {
    if (state.loaded) {
      return state;
    }
    return {
      ...state,
      loading: true,
      error: null
    };
  }),

  on(LibraryActions.loadLibrarySuccess, (state, { items }) => ({
    ...state,
    items: sortLibrary(items),
    loaded: true,
    loading: false
  })),

  on(LibraryActions.loadLibraryFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error
  })),

  on(LibraryActions.addToLibrarySuccess, LibraryActions.saveReadingPositionSuccess, (state, { item }) => ({
    ...state,
    items: putItem(state.items, item)
  })),

  on(LibraryActions.removeFromLibrarySuccess, (state, { editionId }) => ({
    ...state,
    items: state.items.filter(item => item.id !== editionId)
  })),

  on(LibraryActions.addToLibraryFailure, LibraryActions.removeFromLibraryFailure, LibraryActions.saveReadingPositionFailure, (state, { error }) => ({
    ...state,
    error
  })),

  on(UsersActions.logout, () => initialLibraryState)
);
