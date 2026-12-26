export interface AnalysisRequest {
    editionId: number;
    startOffset: number;
    endOffset: number;
    lens: string;
}

export interface Analysis {
    lens: string;
    title: string;
    interpretation: string;
    themes: string[];
    motifs: string;
    quote: string;
    question: string;
}

export interface FollowUpRequest extends AnalysisRequest {
    previousInterpretation: string;
    question: string;
}

export interface FollowUp {
    question: string;
    answer: string;
}
