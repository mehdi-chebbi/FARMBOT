
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

axios.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
axios.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = await AsyncStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const res = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken });
          const { access_token, refreshToken: newRefreshToken } = res.data;
          await AsyncStorage.setItem('token', access_token);
          await AsyncStorage.setItem('refreshToken', newRefreshToken);
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return axios(originalRequest);
        } catch (refreshError) {
          console.error('Refresh token failed:', refreshError);
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('refreshToken');
          window.location.href = '/';
          return Promise.reject(refreshError);
        }
      }
    }
  });
import { BASE_URL } from "@env";
 console.log("i'm here ",BASE_URL);
// REGISTER
export async function register(email, password) {
  console.log(email,password);
  const res = await axios.post(`${BASE_URL}/auth/register`, { email, password });
  await AsyncStorage.setItem('email',email);
  return res.data;
}

export async function registerPhone(phoneNumber, password) {
  const res = await axios.post(`${BASE_URL}/auth/register-by-phone-number`, { phoneNumber, password });
  await AsyncStorage.setItem('phoneNumber',phoneNumber);
  return res.data;
}

export async function confirmCode(email, code,setUser) {
  const res = await axios.post(`${BASE_URL}/auth/confirm`, { email, code });
  await AsyncStorage.setItem('token', res.data.access_token);
  setUser(await getMe());
  return res.data;
}
export async function confirmCodeSmS(phoneNumber, code,setUser) {
  const res = await axios.post(`${BASE_URL}/auth/confirm-sms`, { phoneNumber, code });
  await AsyncStorage.setItem('token', res.data.access_token);
  setUser(await getMe());
  return res.data;
}
// LOGIN
export async function login(email,phoneNumber, password,setUser) {
  const res = await axios.post(`${BASE_URL}/auth/login`, { email,phoneNumber, password });
  const { access_token, refresh_token } = res.data;
  await AsyncStorage.setItem('token', access_token);
  await AsyncStorage.setItem('refreshToken', refresh_token);

  setUser(await getMe());
 
}
export async function getMe() {
  const token = await AsyncStorage.getItem('token');
  const res = await axios.get(`${BASE_URL}/auth/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
}
// LOGOUT
export async function logout() {
  await AsyncStorage.removeItem('token');
  window.location.href = '/';
}
