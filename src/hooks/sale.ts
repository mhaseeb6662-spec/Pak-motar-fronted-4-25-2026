import { createSaleService, deleteSaleService, getSalesService, updateSaleService } from "../services/sale";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { TSaleCreateRequest, TSaleListParams } from "../types/sale";

export const useSales = (params?: TSaleListParams) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["sales", params],
    queryFn: () => getSalesService(params),
  });

  return { data, isLoading, error };
};

export const useCreateSale = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: TSaleCreateRequest) => {
      return createSaleService(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales"] });
    },
  });

  return mutation;
};

export const useUpdateSale = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: TSaleCreateRequest;
    }) => {
      return updateSaleService(id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales"] });
    },
  });

  return mutation;
};
export const useDeleteSale = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: ({
      id,
    }: {
      id: string;
    }) => {
      return deleteSaleService(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["sales"] });
    },
  });

  return mutation;
};
