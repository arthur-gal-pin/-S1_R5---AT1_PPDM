import axios from 'axios';

const api = axios.create({
    baseURL: 'http://10.87.169.98:3300'
});

export default api;