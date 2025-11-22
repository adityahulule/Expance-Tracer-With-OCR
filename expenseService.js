import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/expenses';

export const getExpenses = async () => {
  const response = await axios.get(API_BASE_URL);
  return response.data;
};

export const getExpenseById = async (id) => {
  const response = await axios.get(`${API_BASE_URL}/${id}`);
  return response.data;
};

export const createExpense = async (expense) => {
  const response = await axios.post(API_BASE_URL, expense);
  return response.data;
};

export const updateExpense = async (id, expense) => {
  const response = await axios.put(`${API_BASE_URL}/${id}`, expense);
  return response.data;
};

export const deleteExpense = async (id) => {
  await axios.delete(`${API_BASE_URL}/${id}`);
};

export const uploadReceipt = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const response = await axios.post(`${API_BASE_URL}/upload-receipt`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const getTotalExpenses = async () => {
  const response = await axios.get(`${API_BASE_URL}/total`);
  return response.data;
};

export const getExpensesByCategory = async (category) => {
  const response = await axios.get(`${API_BASE_URL}/category/${category}`);
  return response.data;
};

