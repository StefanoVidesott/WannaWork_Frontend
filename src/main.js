import { createApp } from 'vue'
import { createPinia } from 'pinia'
import axios from 'axios'

import App from './App.vue'
import router from './router'

import './style.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

axios.defaults.baseURL = import.meta.env.VITE_API_BASE_URL

const token = localStorage.getItem('token')
if (token) {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

axios.interceptors.response.use(
  response => response,
  error => {
    const isLoginRequest = error.config.url && error.config.url.includes('/auth/login');

    if (
      error.response && 
      (error.response.status === 401 || error.response.status === 403) && 
      !isLoginRequest 
    ) {
      const authStore = useAuthStore();
      authStore.logout();
      router.push('/');
    }
    
    return Promise.reject(error);
  }
);

app.mount('#app')