import api from "../config/api";
import type {
  TSaleCreateService,
  TSaleListService,
  TSaleCreateRequest,
  TSaleListParams,
} from "../types/sale";

export const createSaleService: TSaleCreateService = async (
  data: TSaleCreateRequest
) => {
  const response = await api.post(`/api/sales`, data);
  return response.data;
};

export const getSalesService: TSaleListService = async (
  params?: TSaleListParams
) => {
  const response = await api.get(`/api/sales`, { params });
  return response.data;
};

export const updateSaleService = async (
  id: string,
  data: TSaleCreateRequest
) => {
  const response = await api.put(`/api/sales/${id}`, data);
  return response.data;
};
export const deleteSaleService = async (
  id: string,
) => {
  const response = await api.delete(`/api/sales/${id}`);
  return response.data;
};
