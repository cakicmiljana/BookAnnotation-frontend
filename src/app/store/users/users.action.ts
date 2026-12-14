import { createAction, props } from '@ngrx/store';
import { User } from 'src/app/models/user';

export const login = createAction('Login', props<{ username: string; password: string }>());
export const loginSuccess = createAction('Login Success', props<{ user: User; token: string }>());
export const loginFailure = createAction('[Auth] Login Failure', props<{ error: string }>());
export const register = createAction('[Auth] Register', props<{ username: string; email: string; password: string }>());
export const registerFailure = createAction('[Auth] Register Failure', props<{ error: string }>());
export const clearAuthError = createAction('[Auth] Clear Error');
export const logout = createAction('Logout Success');
export const sessionRestored = createAction('[Auth] Session Restored', props<{ user: User }>());
export const profileUpdated = createAction('[Auth] Profile Updated', props<{ user: User }>());
