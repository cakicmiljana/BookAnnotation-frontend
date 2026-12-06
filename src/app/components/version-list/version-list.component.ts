import { Component } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { LibraryItem } from 'src/app/models/library-item';
import { AppState } from 'src/app/store/app.state';
import { loadLibrary } from 'src/app/store/library/library.actions';
import { selectLibrary } from 'src/app/store/library/library.selector';

@Component({
  selector: 'app-version-list',
  templateUrl: './version-list.component.html',
  styleUrls: ['./version-list.component.css'],
  standalone: false
})
export class VersionListComponent {
  versions$: Observable<LibraryItem[]>;

  constructor(private store: Store<AppState>) {
    this.versions$ = this.store.select(selectLibrary);
  }

  ngOnInit(): void {
    this.store.dispatch(loadLibrary());
  }
}
