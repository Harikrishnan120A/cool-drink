import apiClient from './client';

export const getSales = async (limit = 50) => {
  const { data } = await apiClient.get('/sales', {
    params: {
      limit,
    },
  });

  return data;
};

export const getSalesSummary = async () => {
  const { data } = await apiClient.get('/sales/summary');
  return data;
};

export const scanSale = async (payload) => {
  const { data } = await apiClient.post('/sales/scan', payload);
  return data;
};

export const createSale = async (payload) => {
  const { data } = await apiClient.post('/sales', payload);
  return data;
};
