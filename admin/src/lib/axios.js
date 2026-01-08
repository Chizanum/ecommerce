 import axios from 'axios';
 
// Create an Axios instance with default configurations
const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // Base URL for your API
  withCredentials: true, // Include credentials in requests
  
});

export default axiosInstance;