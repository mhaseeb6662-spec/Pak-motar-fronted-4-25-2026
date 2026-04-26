import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  loginService,
  registerService,
  verifyOtpService,
} from "../services/auth";
import type {
  TLoginRequest,
  TRegisterRequest,
  TVerifyOtpRequest,
} from "../types/auth";

export const useLogin = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: TLoginRequest) => loginService(data),
    onSuccess: (response) => {
      if (response.success && response.data?.token) {
        // Store token in localStorage
        localStorage.setItem("token", response.data.token);
        // Redirect to dashboard
        navigate("/dashboard");
      }
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: (data: TRegisterRequest) => registerService(data),
  });
};

export const useVerifyOtp = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: TVerifyOtpRequest) => verifyOtpService(data),
    onSuccess: (response) => {
      if (response.success && response.data?.token) {
        // Store token in localStorage
        localStorage.setItem("token", response.data.token);
        // Redirect to dashboard
        navigate("/dashboard");
      }
    },
  });
};
