import axios from 'axios';
import { ApiResponse, UploadResponse } from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3005/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
});

apiClient.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 500) {
      console.error('Server error:', error.response.data);
    }
    return Promise.reject(error);
  }
);

export const apiService = {
  uploadFile: async (formData: FormData): Promise<UploadResponse> => {
    const response = await apiClient.post('/file/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  getAllData: async (filters: any = {}): Promise<ApiResponse> => {
    const response = await apiClient.post('/allData/list', filters);
    console.log("Raw API response:", response);
    return response.data;
  },

  getStats: async (filters: any = {}): Promise<any> => {
    const response = await apiClient.post('/allData/stats', filters);
    return response.data;
  },

  getAllParentProjects: async (): Promise<any> =>{
    const response = await apiClient.post('/getAllParentProjects');
    return response.data;
  },

  getAllProjectsName: async (parentProjectName: any): Promise<any> =>{
    const response = await apiClient.post('/getAllProjectsName', {parentProjectName});
    return response.data;
  },

  getAllAssignee: async (parentProjectName: any): Promise<any> =>{
    const response = await apiClient.post('/getAllAssignee', {parentProjectName});
    return response.data;
  },
  getAllProjectLeads: async (): Promise<any> =>{
    const response = await apiClient.post('/getAllProjectLeads');
    return response.data;
  },

  healthCheck: async (): Promise<string> => {
    const response = await apiClient.get('/');
    return response.data;
  },
};

export default apiService;
