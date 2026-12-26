import { NgModule, isDevMode } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { WorkListComponent } from './components/work-list/work-list.component';
import { provideHttpClient, withInterceptors, withInterceptorsFromDi } from '@angular/common/http';
import { authInterceptor } from './auth/auth.interceptor';
import { EditionPreviewComponent } from './components/edition-preview/edition-preview.component';
import { EditionViewerComponent } from './components/edition-viewer/edition-viewer.component';
import { MyLibraryComponent } from './components/my-library/my-library.component';
import { MenuToolbarComponent } from './components/menu-toolbar/menu-toolbar.component';
import { MatIconModule } from '@angular/material/icon';
import { AccountComponent } from './components/account/account.component';
import { VersionPreviewComponent } from './components/version-preview/version-preview.component';
import { EditionAnnotatorComponent } from './components/edition-annotator/edition-annotator.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { VersionUploadComponent } from './components/version-upload/version-upload.component';
import { MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { AccountUpdateComponent } from './components/account-update/account-update.component';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LogInComponent } from './components/log-in/log-in.component';
import { SignUpComponent } from './components/sign-up/sign-up.component';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { StoreDevtoolsModule } from '@ngrx/store-devtools';
import { UsersEffects } from './store/users/users.effects';
import { userReducer } from './store/users/users.reducer';
import { editionsReducer } from './store/editions/editions.reducer';
import { EditionsEffects } from './store/editions/editions.effects';
import { WorkPreviewComponent } from './components/work-preview/work-preview.component';
import { annotationsReducer } from './store/annotations/annotations.reducer';
import { AnnotationsEffects } from './store/annotations/annotations.effects';
import { notesReducer } from './store/notes/notes.reducer';
import { NotesEffects } from './store/notes/notes.effects';
import { libraryReducer } from './store/library/library.reducer';
import { LibraryEffects } from './store/library/library.effects';
import { WorkCoverComponent } from './components/work-cover/work-cover.component';
import { EmptyStateComponent } from './components/empty-state/empty-state.component';
import { LibraryViewComponent } from './components/library-view/library-view.component';
import { NotebookComponent } from './components/notebook/notebook.component';
import { EditionSearchComponent } from './components/edition-search/edition-search.component';
import { PassageAnalysisComponent } from './components/passage-analysis/passage-analysis.component';
import { ResearchToolsComponent } from './components/research-tools/research-tools.component';
@NgModule({ declarations: [
        AppComponent,
        WorkCoverComponent,
        EmptyStateComponent,
        LibraryViewComponent,
        NotebookComponent,
        EditionSearchComponent,
        PassageAnalysisComponent,
        ResearchToolsComponent,
        WorkListComponent,
        EditionPreviewComponent,
        WorkPreviewComponent,
        EditionViewerComponent,
        MyLibraryComponent,
        MenuToolbarComponent,
        AccountComponent,
        VersionPreviewComponent,
        EditionAnnotatorComponent,
        VersionUploadComponent,
        AccountUpdateComponent,
        LogInComponent,
        SignUpComponent
    ],
    bootstrap: [AppComponent],
    imports: [BrowserModule,
        AppRoutingModule,
        MatIconModule,
        BrowserAnimationsModule,
        MatDialogModule,
        FormsModule,
        MatTooltipModule,
        MatSnackBarModule,
        StoreModule.forRoot({ auth: userReducer, editions: editionsReducer,annotations: annotationsReducer, notes: notesReducer, library: libraryReducer }),
        EffectsModule.forRoot([UsersEffects, EditionsEffects,AnnotationsEffects, NotesEffects, LibraryEffects]),
        StoreDevtoolsModule.instrument({ maxAge: 25, logOnly: !isDevMode() })], providers: [provideHttpClient(withInterceptors([authInterceptor]), withInterceptorsFromDi())] })
export class AppModule {
}
