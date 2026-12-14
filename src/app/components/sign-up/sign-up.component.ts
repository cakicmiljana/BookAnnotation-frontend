import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { AppState } from 'src/app/store/app.state';
import { clearAuthError, register } from 'src/app/store/users/users.action';
import { selectAuthError, selectLoading } from 'src/app/store/users/users.selector';

@Component({
    selector: 'app-sign-up',
    templateUrl: './sign-up.component.html',
    styleUrls: ['../log-in/log-in.component.css', '../log-in/login-form.css', './sign-up.component.css'],
    standalone: false
})
export class SignUpComponent implements OnInit {
    username = '';
    email = '';
    password = '';
    confirmPassword = '';
    showPassword = false;
    loading$ = this.store.select(selectLoading);
    error$ = this.store.select(selectAuthError);

    constructor(private store: Store<AppState>) {
    }

    ngOnInit(): void {
        this.store.dispatch(clearAuthError());
    }

    get passwordsMatch(): boolean {
        return this.password === this.confirmPassword;
    }

    signUp(): void {
        this.store.dispatch(register({ username: this.username.trim(), email: this.email.trim(), password: this.password }));
    }
}
