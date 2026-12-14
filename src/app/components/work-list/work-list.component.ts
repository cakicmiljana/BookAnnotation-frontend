import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { Work } from 'src/app/models/work';
import { WorksService } from 'src/app/services/works.service';

@Component({
  selector: 'app-work-list',
  templateUrl: './work-list.component.html',
  styleUrls: ['./work-list.component.css'],
  standalone: false
})
export class WorkListComponent {
  works$: Observable<Work[]>;

  constructor(private worksService: WorksService) {
    this.works$ = this.worksService.getAllWorks();
  }

}
