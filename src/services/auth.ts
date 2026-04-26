import api from '../config/api';
import type {
    TRegisterRequest,
    TRegisterResponse,
    TVerifyOtpRequest,
    TVerifyOtpResponse,
    TLoginRequest,
    TLoginResponse,
    TRegisterService,
    TVerifyOtpService,
    TLoginService,
    
} from '../types/auth';
export const registerService: TRegisterService = async (data: TRegisterRequest) => {
    const response = await api.post<TRegisterResponse>('/api/auth/register', data);
    return response.data;
};

export const verifyOtpService: TVerifyOtpService = async (data: TVerifyOtpRequest) => {
    const response = await api.post<TVerifyOtpResponse>('/api/auth/verify-otp', data);
    return response.data;
};

export const loginService: TLoginService = async (data: TLoginRequest) => {
    const response = await api.post<TLoginResponse>('/api/auth/login', data);
    return response.data;
};

