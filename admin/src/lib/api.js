import axiosInstance from './axios';


export const productApi = {
    getAll: async () => {
        const { data } = await axiosInstance.get('/admin/products');
        return data;
    },

    create: async (formData) => {
        const { data } = await axiosInstance.post('/admin/products', formData);
        return data;
    },

    update: async ({ id, formData }) => {
        const { data } = await axiosInstance.put(`/admin/products/${id}`, formData);
        return data;
    },

    delete: async ({ id }) => {
        const { data } = await axiosInstance.delete(`/admin/products/${id}`);
        return data;
    }
}


export const orderApi = {
    getAll: async (params) => {
        const { data } = await axiosInstance.get('/admin/orders', { params });
        return data;
    },

    updateStatus: async ({ id, status }) => {
        const { data } = await axiosInstance.patch(`/admin/orders/${id}/status`, { status });
        return data;
    }
}

export const statsApi = {
    getDashboard: async () => {
        const { data } = await axiosInstance.get('/admin/stats');
        return data;
    }
}

export const customerApi = {
    getAll: async (params) => {
        const { data } = await axiosInstance.get('/admin/customers', { params });
        return data;
    },
    getById: async (id) => {
        const { data } = await axiosInstance.get(`/admin/customers/${id}`);
        return data;
    }
} 