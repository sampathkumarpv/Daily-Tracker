import api from './client';

export interface AuthUser {
  id: number;
  email: string;
  displayName: string;
}

/** A sign-in provider the server has enabled. startUrl is opened as a full page navigation. */
export interface SignInOption {
  id: string;
  label: string;
  startUrl: string;
}

export interface AuthStatus {
  setupRequired: boolean;
  providers: SignInOption[];
}

/** Server error shape shared by every API endpoint. */
export interface ApiErrorBody {
  error: string;
  message: string;
}

/** Read-only account details shown on the profile page. */
export interface AuthProfile {
  id: number;
  email: string;
  displayName: string;
  createdAt: number;
  hasPassword: boolean;
  providers: { id: string; label: string; linked: boolean }[];
}

export const authApi = {
  async getStatus(): Promise<AuthStatus> {
    const { data } = await api.get<AuthStatus>('/auth/status');
    return data;
  },

  /** Resolves with the owner when the session cookie is valid; rejects with 401 otherwise. */
  async me(): Promise<AuthUser> {
    const { data } = await api.get<AuthUser>('/auth/me');
    return data;
  },

  async login(email: string, password: string): Promise<AuthUser> {
    const { data } = await api.post<AuthUser>('/auth/login', { email, password });
    return data;
  },

  async setup(email: string, password: string, displayName: string): Promise<AuthUser> {
    const { data } = await api.post<AuthUser>('/auth/setup', { email, password, displayName });
    return data;
  },

  async profile(): Promise<AuthProfile> {
    const { data } = await api.get<AuthProfile>('/auth/profile');
    return data;
  },

  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
};
