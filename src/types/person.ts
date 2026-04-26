export interface IPerson {
  _id: string;
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  name?: string;
  fatherName?: string;
  cast?: string;
  cnic?: string;
  phone1?: string;
  phone2?: string;
  address?: string;
  picture?: string;
  signature?: string;
  fingerprint?: string;
  status?: string;
  givingCredit?: number;
  takingCredit?: number;
  createdAt: string;
  updatedAt: string;
}

export interface TPersonCreateRequest {
  name?: string;
  fatherName?: string;
  cast?: string;
  cnic?: string;
  phone1?: string;
  phone2?: string;
  address?: string;
  picture?: string;
  signature?: string;
  fingerprint?: string;
}

export interface TPersonResponse {
  success: boolean;
  message: string;
  data: IPerson | null;
}

export interface TPersonListResponse {
  success: boolean;
  message: string;
  data: {
    persons: IPerson[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export type TPersonCreateService = (
  data: TPersonCreateRequest
) => Promise<TPersonResponse>;

export interface TPersonListParams {
  page?: number;
  limit?: number;
  search?: string;
}

export type TPersonListService = (
  params?: TPersonListParams
) => Promise<TPersonListResponse>;

export type TPersonGetByIdService = (id: string) => Promise<TPersonResponse>;
