import api from "../config/api";
import type {
  TCreateCompanyRequest,
  TCompanyResponse,
  TCompaniesListResponse,
  TCreateModelRequest,
  TModelResponse,
  TModelsListResponse,
  TCreateCompanyService,
  TListCompaniesService,
  TCreateModelService,
  TListModelsService,
} from "../types/company";

export const createCompanyService: TCreateCompanyService = async (
  data: TCreateCompanyRequest
) => {
  // Include userId if available for backends that still require it
  const userId = localStorage.getItem("userId") || undefined;
  const payload = userId ? { ...data, userId } : data;
  const response = await api.post<TCompanyResponse>("/api/companies", payload);
  return response.data;
};

export const listCompaniesService: TListCompaniesService = async (params) => {
  const cleanParams = params
    ? Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== undefined && v !== null && v !== ""
        )
      )
    : undefined;

  const response =
    cleanParams && Object.keys(cleanParams).length > 0
      ? await api.get<TCompaniesListResponse>("/api/companies", {
          params: cleanParams,
        })
      : await api.get<TCompaniesListResponse>("/api/companies");
  return response.data;
};

export const createModelService: TCreateModelService = async (
  data: TCreateModelRequest
) => {
  const response = await api.post<TModelResponse>("/api/models", data);
  return response.data;
};

export const listModelsService: TListModelsService = async (params) => {
  const response = await api.get<TModelsListResponse>("/api/models", {
    params,
  });
  return response.data;
};
