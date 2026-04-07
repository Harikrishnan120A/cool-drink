const AUTH_TOKEN_KEY = 'cool-drinks-auth-token';

export const getAuthToken = () => {
  return window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
};

export const setAuthToken = (token) => {
  window.localStorage.setItem(AUTH_TOKEN_KEY, token);
};

export const clearAuthToken = () => {
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
};
