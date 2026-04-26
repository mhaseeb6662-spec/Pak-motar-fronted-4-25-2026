import {
  createPersonService,
  getPersonsService,
  getPersonByIdService,
} from "../services/person";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { TPersonCreateRequest, TPersonListParams } from "../types/person";

export const usePersons = (params?: TPersonListParams) => {
  // Return the full object from useQuery
  return useQuery({
    queryKey: ["persons", params],
    queryFn: () => getPersonsService(params),
  });
};


export const usePersonById = (id: string | null) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ["person", id],
    queryFn: () => {
      if (!id) throw new Error("Person ID is required");
      return getPersonByIdService(id);
    },
    enabled: !!id,
  });

  return { data, isLoading, error };
};

export const useCreatePerson = () => {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: TPersonCreateRequest) => {
      console.log("🚀 [useCreatePerson] Starting person creation...");
      console.log("📝 [useCreatePerson] Input data:", data);

      return createPersonService(data);
    },
    onSuccess: (response) => {
      console.log("✅ [useCreatePerson] Person created successfully!");
      console.log("📥 [useCreatePerson] Response:", response);
      queryClient.invalidateQueries({ queryKey: ["persons"] });
    },
    onError: (error) => {
      console.error("❌ [useCreatePerson] Error creating person:", error);
    },
  });

  return mutation;
};
