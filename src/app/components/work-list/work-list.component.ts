import { Component } from '@angular/core';
import { catchError, debounceTime, EMPTY, Observable, Subject, switchMap } from 'rxjs';
import { WorksPage, WorksPageRequest } from 'src/app/models/work';
import { WorksService } from 'src/app/services/works.service';

@Component({
  selector: 'app-work-list',
  templateUrl: './work-list.component.html',
  styleUrls: ['./work-list.component.css'],
  standalone: false
})
export class WorkListComponent {
  worksPage$: Observable<WorksPage>;
  private requests$ = new Subject<WorksPageRequest>();

  constructor(private worksService: WorksService) {
    // debounce so typing in the filter sends one request; switchMap drops outdated responses
    this.worksPage$ = this.requests$.pipe(
      debounceTime(250),
      switchMap(request => this.worksService.getWorksPage(request).pipe(
        catchError(() => EMPTY)
      ))
    );
  }

  loadWorks(request: WorksPageRequest): void {
    this.requests$.next(request);
  }
}
