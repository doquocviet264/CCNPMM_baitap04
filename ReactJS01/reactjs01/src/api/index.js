import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api', // Địa chỉ API backend của bạn
});

export const fetchProductsByCategory = (slug, page = 1, limit = 10) =>
    API.get(`/products/category/${slug}?page=${page}&limit=${limit}`);

export const searchProducts = (params) =>
    API.get('/products/search', { params });