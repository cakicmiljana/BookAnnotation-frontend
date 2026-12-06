import { LibraryItem } from "src/app/models/library-item";

export interface LibraryState {
  items: LibraryItem[];
  loaded: boolean;
  loading: boolean;
  error: string | null;
}

export const initialLibraryState: LibraryState = {
  items: [],
  loaded: false,
  loading: false,
  error: null
};
