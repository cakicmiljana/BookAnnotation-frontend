import { Passage } from './passage';

export interface SearchResponse {
    mode: string;
    total: number;
    results: Passage[];
}
