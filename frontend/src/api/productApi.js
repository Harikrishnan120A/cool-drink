import apiClient from './client';

export const getProducts = async (filters = {}) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== undefined)
  );

  const { data } = await apiClient.get('/products', { params });
  return data;
};

export const getProductById = async (id) => {
  const { data } = await apiClient.get(`/products/${id}`);
  return data;
};

export const createProduct = async (payload) => {
  const { data } = await apiClient.post('/products', payload, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
};

export const updateProduct = async (id, payload) => {
  const { data } = await apiClient.put(`/products/${id}`, payload, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return data;
};

export const deleteProduct = async (id) => {
  await apiClient.delete(`/products/${id}`);
};

export const getLowStockAlerts = async () => {
  const { data } = await apiClient.get('/products/alerts/low-stock');
  return data;
};

export const exportProductsCsv = async (filters = {}) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== '' && value !== undefined)
  );

  const response = await apiClient.get('/products/export/csv', {
    params,
    responseType: 'blob',
  });

  return response;
};
