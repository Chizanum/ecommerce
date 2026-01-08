 import axios from 'axios';
 
// Create an Axios instance with default configurations
const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error('VITE_API_BASE_URL environment variable is not defined');
}
const axiosInstance = axios.create({
  baseURL: baseURL, // Base URL for your API
  withCredentials: true, // Include credentials in requests
  
});

export default axiosInstance;