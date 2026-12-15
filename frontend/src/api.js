import axios from 'axios'

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'}/api`
})

export const getMenu = () => api.get('/menu')
export const createOrder = (payload) => api.post('/orders', payload)
export const payDemo = (orderId) => api.post(`/payments/demo/${orderId}`)
export const confirmCash = (orderId) => api.post(`/payments/cash/${orderId}`)
export const getOrder = (orderId) => api.get(`/orders/${orderId}`)

export const submitComplaint = (payload) => api.post('/complaints', payload)
