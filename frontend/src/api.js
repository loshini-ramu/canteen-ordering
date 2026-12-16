import axios from 'axios'

const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim()
const apiOrigin = configuredApiUrl || (import.meta.env.DEV ? 'http://localhost:8080' : '')

if (!apiOrigin) {
  throw new Error('VITE_API_BASE_URL must be set when building the production frontend.')
}

const apiBaseUrl = `${apiOrigin.replace(/\/+$/, '').replace(/\/api$/i, '')}/api`

const api = axios.create({
  baseURL: apiBaseUrl
})

export const getMenu = () => api.get('/menu')
export const createOrder = (payload) => api.post('/orders', payload)
export const payDemo = (orderId) => api.post(`/payments/demo/${orderId}`)
export const confirmCash = (orderId) => api.post(`/payments/cash/${orderId}`)
export const getOrder = (orderId) => api.get(`/orders/${orderId}`)

export const submitComplaint = (payload) => api.post('/complaints', payload)
