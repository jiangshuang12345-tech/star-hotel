import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'/api'}); api.interceptors.request.use(c=>{const t=localStorage.getItem('token');if(t)c.headers.Authorization=`Bearer ${t}`;return c}); api.interceptors.response.use(r=>r,r=>{if(r.response?.status===401){localStorage.clear();location.reload()}return Promise.reject(r)});
export const msg=(e:any)=>e.response?.data?.message||e.message||'操作失败';
