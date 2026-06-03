import axios from 'axios'
import { useUserStore } from '../stores/user'

const baseURL = import.meta.env.VITE_API_URL || '/api'

const axiosInstance = axios.create({
  baseURL: baseURL + '/api',
  timeout: 10000
})

axiosInstance.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response.status === 401) {
      const userStore = useUserStore()
      userStore.logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const api = {
  parkingLots: {
    getAll: () => axiosInstance.get('/parking-lots'),
    getById: (id) => axiosInstance.get(`/parking-lots/${id}`),
    create: (data) => axiosInstance.post('/parking-lots', data),
    update: (id, data) => axiosInstance.put(`/parking-lots/${id}`),
    delete: (id) => axiosInstance.delete(`/parking-lots/${id}`),
    getSpaces: (id) => axiosInstance.get(`/parking-lots/${id}/spaces`)
  },
  parkingSpaces: {
    getAll: (params) => axiosInstance.get('/parking-spaces', { params }),
    getById: (id) => axiosInstance.get(`/parking-spaces/${id}`),
    create: (data) => axiosInstance.post('/parking-spaces', data),
    update: (id, data) => axiosInstance.put(`/parking-spaces/${id}`, data),
    delete: (id) => axiosInstance.delete(`/parking-spaces/${id}`)
  },
  reservations: {
    getAll: (params) => axiosInstance.get('/reservations', { params }),
    getById: (id) => axiosInstance.get(`/reservations/${id}`),
    create: (data) => axiosInstance.post('/reservations', data),
    update: (id, data) => axiosInstance.put(`/reservations/${id}`, data),
    delete: (id) => axiosInstance.delete(`/reservations/${id}`)
  },
  users: {
    login: (data) => axiosInstance.post('/users/login', data),
    register: (data) => axiosInstance.post('/users/register', data),
    getById: (id) => axiosInstance.get(`/users/${id}`),
    update: (id, data) => axiosInstance.put(`/users/${id}`, data)
  }
}
