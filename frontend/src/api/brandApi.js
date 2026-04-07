import apiClient from './client';

export const getBrands = async () => {
  const { data } = await apiClient.get('/brands');
  return data;
};

export const createBrand = async (payload) => {
  const { data } = await apiClient.post('/brands', payload);
  return data;
};

export const updateBrand = async (id, payload) => {
  const { data } = await apiClient.put(`/brands/${id}`, payload);
  return data;
};

export const deleteBrand = async (id) => {
  await apiClient.delete(`/brands/${id}`);
};
