export interface WorkSummary {
    id: number;
    title: string;
    author: string;
    description: string | null;
    country: string | null;
    originalLanguage: string | null;
    publicationYear: number | null;
}

export interface Work extends WorkSummary {
    editionCount: number;
}

export interface WorksPageRequest {
    page: number;
    pageSize: number;
    q: string;
    sort: string;
}

export interface WorksPage {
    items: Work[];
    // number of works matching the filter, on all pages
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}
