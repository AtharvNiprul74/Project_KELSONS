import axios from 'axios'
import { auth } from '../firebase'

// Same API, but every request carries the admin's Firebase login token
const adminApi = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000/api') + '/admin',
})

adminApi.interceptors.request.use(async (config) => {
  const user = auth.currentUser
  if (user) {
    config.headers.Authorization = `Bearer ${await user.getIdToken()}`
  }
  return config
})

// Readable message from a failed request
export function errorText(err) {
  if (err.response && err.response.data && err.response.data.message) return err.response.data.message
  return 'Could not reach the server. Is the backend running?'
}

export default adminApi
