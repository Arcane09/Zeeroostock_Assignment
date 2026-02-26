import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000
});

export async function searchInventory(params) {
  const response = await api.get('/search', { params });
  return response.data;
}

export async function fetchSuppliers() {
  const response = await api.get('/suppliers');
  return response.data;
}

export async function createSupplierApi(payload) {
  const response = await api.post('/suppliers', payload);
  return response.data;
}

export async function createInventoryApi(payload) {
  const response = await api.post('/inventory', payload);
  return response.data;
}
