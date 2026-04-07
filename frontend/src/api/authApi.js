import apiClient from './client';

export const loginUser = async (payload) => {
  const { data } = await apiClient.post('/auth/login', payload);
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data;
};

export const getUsers = async () => {
  const { data } = await apiClient.get('/auth/users');
  return data;
};

export const createUser = async (payload) => {
  const { data } = await apiClient.post('/auth/users', payload);
  return data;
};

export const updateUser = async (id, payload) => {
  const { data } = await apiClient.patch(`/auth/users/${id}`, payload);
  return data;
};
