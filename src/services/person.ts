import api from "../config/api";
import type {
  TPersonCreateService,
  TPersonListService,
  TPersonGetByIdService,
  TPersonCreateRequest,
  TPersonListParams,
} from "../types/person";

export const createPersonService: TPersonCreateService = async (
  data: TPersonCreateRequest
) => {
  console.log("🌐 [createPersonService] Making API request to /api/persons");
  console.log("📤 [createPersonService] Request payload:", data);

  try {
    const response = await api.post(`/api/persons`, data);
    console.log("✅ [createPersonService] API request successful");
    console.log("📥 [createPersonService] Response status:", response.status);
    console.log("📥 [createPersonService] Response data:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("❌ [createPersonService] API request failed");
    console.error("❌ [createPersonService] Error details:", error);
    console.error(
      "❌ [createPersonService] Error response:",
      error?.response?.data
    );
    throw error;
  }
};

export const getPersonsService: TPersonListService = async (
  params?: TPersonListParams
) => {
  const response = await api.get(`/api/persons`, { params });
  return response.data;
};

export const getPersonByIdService: TPersonGetByIdService = async (
  id: string
) => {
  const response = await api.get(`/api/persons/${id}`);
  return response.data;
};
