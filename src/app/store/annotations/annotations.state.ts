import { EntityAdapter, EntityState, createEntityAdapter } from "@ngrx/entity";
import { Annotation } from "src/app/models/annotation";

export interface AnnotationsState extends EntityState<Annotation> {
  loading: boolean;
  error: string | null;
}

export const adapter: EntityAdapter<Annotation> = createEntityAdapter<Annotation>({
  selectId: (annotation: Annotation) => annotation.id,
  sortComparer: (a: Annotation, b: Annotation) => a.startOffset - b.startOffset
});

export const initialAnnotationsState: AnnotationsState = adapter.getInitialState({
  loading: false,
  error: null
});
