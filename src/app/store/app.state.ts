import { AnnotationsState } from './annotations/annotations.state';
import { EditionsState } from './editions/editions.state';
import { LibraryState } from './library/library.state';
import { NotesState } from './notes/notes.state';
import { UsersState } from './users/users.state';

export interface AppState {
  auth: UsersState;
  editions: EditionsState;
  annotations: AnnotationsState;
  notes: NotesState;
  library: LibraryState;
}
