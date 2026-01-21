import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api';

export const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Note: Auth interceptor will be added in a hook/context to access Clerk's useAuth() 
// or by passing the token directly to the services.
