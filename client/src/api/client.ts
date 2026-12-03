import axios from 'axios';

/** Fired when an app request comes back 401, meaning the session has ended. */
export const UNAUTHORIZED_EVENT = 'suvadi:unauthorized';

const api = axios.create({
  baseURL: '/api/v1',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Auth endpoints report wrong credentials as 401 too; only a lost session should reset the app
    const url: string = error?.config?.url ?? '';
    const isAuthEndpoint = url.startsWith('/auth/');
    if (error?.response?.status === 401 && !isAuthEndpoint) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    return Promise.reject(error);
  },
);

export default api;
