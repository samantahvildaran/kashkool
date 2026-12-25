import axios from 'axios'
import { API_ENDPOINT } from '@/constants/API_ENDPOINTS'
import { errorHandler } from '@/services/errorHandler';

export const api = axios.create({
    baseURL: API_ENDPOINT.BASE_URL,
    timeout: 10000
})

api.interceptors.response.use(
    (response) => response,
    (error) => {
        errorHandler(error)
        return Promise.reject(error);
    }
);
