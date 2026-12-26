import { Component, Input } from '@angular/core';

@Component({
    selector: 'app-research-tools',
    templateUrl: './research-tools.component.html',
    styleUrls: ['./research-tools.component.css'],
    standalone: false
})
export class ResearchToolsComponent {
    @Input()
    editionId = 0;
    tools = [
        { mode: 'search', title: 'Semantic Search', icon: 'manage_search', description: 'Find passages by idea, theme, or meaning.' },
        { mode: 'analysis', title: 'AI Literary Analysis', icon: 'auto_awesome', description: 'Explore imagery, motifs, and interpretations.' }
    ];
}
