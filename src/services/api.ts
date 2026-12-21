import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CommonActions } from '@react-navigation/native';
import { navigationRef } from '../navigation/RootNavigation';

const BASE_URL = 'http://192.168.1.16:8000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let isHandling401 = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';

    if (status === 401 && !url.includes('/auth/login') && !url.includes('/auth/google-login')) {
      if (!isHandling401) {
        isHandling401 = true;
        try {
          await AsyncStorage.removeItem('userToken');
          await AsyncStorage.removeItem('userInfo');
          if (navigationRef.isReady()) {
            navigationRef.dispatch(
              CommonActions.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              })
            );
          }
        } finally {
          setTimeout(() => {
            isHandling401 = false;
          }, 1500);
        }
      }
    } else if (status === 503 && error?.response?.data?.maintenance_mode) {
      if (navigationRef.isReady()) {
        navigationRef.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Maintenance', params: { message: error.response.data.message } }],
          })
        );
      }
    }

    return Promise.reject(error);
  }
);

export default api;
