export interface ISale {
  _id: string;
  userId: string;
  date: string;
  buyer: {
    id: {
      _id: string;
      name: string;
      phone1?: string;
      address?: string;
    };
    name: string;
  };
  witness: {
    id: {
      _id: string;
      name: string;
      phone1?: string;
      address?: string;
    };
    name: string;
  };
  car: {
    id: {
      _id: string;
      serialNo: string;
      company: string;
      carModel: string;
      registration: string;
    };
    serialNo: string;
    company: string;
    model: string;
    registration: string;
  };
  extraKeys: boolean;
  documents: boolean;
  numberPlates: boolean;
  amount: number;
  note?: string;
  attachedDocuments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TSaleCreateRequest {
  date: string;
  buyer: {
    id: string;
    name: string;
  };
  witness: {
    id: string;
    name: string;
  };
  car: {
    id: string;
    serialNo: string;
    company: string;
    model: string;
    registration: string;
  };
  extraKeys?: boolean;
  documents?: boolean;
  numberPlates?: boolean;
  amount: number;
  note?: string;
  attachedDocuments?: string[];
  paymentDetails:any
}

export interface TSaleResponse {
  success: boolean;
  message: string;
  data: ISale | null;
}

export interface TSaleListResponse {
  success: boolean;
  message: string;
  data: {
    sales: ISale[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages?:number;
      pages: number;
    };
  };
}

export type TSaleCreateService = (
  data: TSaleCreateRequest
) => Promise<TSaleResponse>;

export type TSaleListParams = {
  page?: number;
  limit?: number;
  buyerName?: string;
  serialNo?: string;
  paymentType?: "full" | "credit" | "installment";
  paymentStatus?: "paid" | "partial" | "unpaid";
  startDate?: string;
  endDate?: string;
};

export type TSaleListService = (
  params?: TSaleListParams
) => Promise<TSaleListResponse>;
