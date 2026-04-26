// Register Request
export interface TRegisterRequest {
    name: string;
    email: string;
    password: string;
}

// Register Response
export interface TRegisterResponse {
    success: boolean;
    message: string;
    data: {
        devCode?: string; // Only in development mode
        emailSent: boolean;
    } | null;
}

// Verify OTP Request
export interface TVerifyOtpRequest {
    email: string;
    otp: string;
}

// Verify OTP Response
export interface TVerifyOtpResponse {
    success: boolean;
    message: string;
    data: {
        token: string;
    } | null;
}

// Login Request
export interface TLoginRequest {
    email: string;
    password: string;
}

// Login Response
export interface TLoginResponse {
    success: boolean;
    message: string;
    data: {
        token: string;
    } | null;
}

// Error Response
export interface TErrorResponse {
    success: false;
    message: string;
    data: string | object | null;
}

// Service Types
export type TRegisterService = (data: TRegisterRequest) => Promise<TRegisterResponse>;
export type TVerifyOtpService = (data: TVerifyOtpRequest) => Promise<TVerifyOtpResponse>;
export type TLoginService = (data: TLoginRequest) => Promise<TLoginResponse>;

