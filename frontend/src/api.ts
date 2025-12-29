import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

// Save order
export const saveOrder = async (order: any) => {
  const res = await api.post('/order', order);
  return res.data;
};

// Get saved order
export const getOrder = async () => {
  const res = await api.get('/order');
  return res.data;
};

// Get exchange rates
export const getRates = async () => {
  const res = await api.get('/rates');
  return res.data.rates;
};