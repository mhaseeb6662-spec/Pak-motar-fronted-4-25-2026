import {
  createPurchaseService,
  getPurchasesService,
} from "../services/purchase";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  TPurchaseCreateRequest,
  TPurchaseListParams,
} from "../types/purchase";

export const usePurchases = (params?: TPurchaseListParams) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["purchases", params],
    queryFn: () => getPurchasesService(params),
  });

  return { data, isLoading, error };
};

export const useCreatePurchase = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (
      data: Omit<TPurchaseCreateRequest, "userId"> & { userId?: string }
    ) => {
      const userId = data.userId || localStorage.getItem("userId") || "";
      return createPurchaseService({ ...(data as any), userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
    },
  });

  return mutation;
};
