import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { Edition } from '../../models/edition';
import { Work, WorksPage, WorksPageRequest } from '../../models/work';
import { VersionUploadComponent } from '../version-upload/version-upload.component';
@Component({
    selector: 'app-library-view', standalone: false,
    templateUrl: './library-view.component.html', styleUrls: ['./library-view.component.css', './library-responsive.css']
})
export class LibraryViewComponent implements OnInit {
    @Input()
    editions: Edition[] | null = [];
    // one page of works from the server, used when !personal
    @Input()
    worksPage: WorksPage | null = null;
    @Input()
    personal = false;
    // asks the parent to load another page of works
    @Output()
    worksRequest = new EventEmitter<WorksPageRequest>();
    query = '';
    sort = 'title';
    view = 'grid';
    language = '';
    currentPage = 1;
    worksPerPage = 9;

    constructor(private dialog: MatDialog, private router: Router) { }

    ngOnInit(): void {
        this.requestWorks();
    }

    get languages(): string[] {
        const languages: string[] = [];
        for (const edition of this.editions || []) {
            if (!languages.includes(edition.language)) {
                languages.push(edition.language);
            }
        }
        return languages.sort();
    }

    get visibleEditions(): Edition[] {
        const query = this.query.toLocaleLowerCase().trim();
        return [...(this.editions || [])].filter(edition => (edition.work.title + ' ' + edition.work.author).toLocaleLowerCase().includes(query))
            .filter(edition => this.language === '' || edition.language === this.language)
            .sort((a, b) => this.sort === 'author' ? a.work.author.localeCompare(b.work.author) : this.sort === 'year' ? (a.work.publicationYear ?? 0) - (b.work.publicationYear ?? 0) : a.work.title.localeCompare(b.work.title));
    }

    get totalWorkPages(): number {
        const pages = this.worksPage?.totalPages ?? 0;
        if (pages < 1) {
            return 1;
        }
        return pages;
    }

    get pagedWorks(): Work[] {
        return this.worksPage?.items ?? [];
    }

    get pageNumbers(): number[] {
        const numbers: number[] = [];
        for (let page = 1; page <= this.totalWorkPages; page++) {
            numbers.push(page);
        }
        return numbers;
    }

    goToWorkPage(page: number): void {
        if (page < 1 || page > this.totalWorkPages) {
            return;
        }
        this.currentPage = page;
        this.requestWorks();
        window.scrollTo({ top: 0 });
    }

    // called when the filter or sort changes
    onFiltersChange(): void {
        this.currentPage = 1;
        this.requestWorks();
    }

    private requestWorks(): void {
        if (this.personal) {
            return;
        }
        this.worksRequest.emit({ page: this.currentPage, pageSize: this.worksPerPage, q: this.query, sort: this.sort });
    }

    get totalCount(): number {
        if (this.personal) {
            return this.editions?.length || 0;
        }
        return this.worksPage?.total || 0;
    }

    get visibleCount(): number {
        if (this.personal) {
            return this.visibleEditions.length;
        }
        return this.worksPage?.items.length || 0;
    }

    get isFiltered(): boolean {
        return this.query !== '' || this.language !== '';
    }

    clearFilters(): void {
        this.query = '';
        this.language = '';
        this.onFiltersChange();
    }
    
    upload(): void {
        const dialogRef = this.dialog.open(VersionUploadComponent, { width: '560px', data: { title: '', author: '', language: 'English' } });
        dialogRef.componentInstance.versionUploaded.subscribe(edition => {
            dialogRef.close();
            this.router.navigate(['/book', edition.id]);
        });
    }
}
