import api from "../config/api";
import type {
  TPurchaseCreateService,
  TPurchaseListService,
  TPurchaseCreateRequest,
  TPurchaseListParams,
} from "../types/purchase";

export const createPurchaseService: TPurchaseCreateService = async (
  data: TPurchaseCreateRequest
) => {
  const response = await api.post(`/api/purchases`, data);
  return response.data;
};

export const getPurchasesService: TPurchaseListService = async (
  params?: TPurchaseListParams
) => {
  const response = await api.get(`/api/purchases`, { params });
  return response.data;
};
