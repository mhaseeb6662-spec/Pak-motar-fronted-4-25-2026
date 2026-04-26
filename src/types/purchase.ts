export interface IPurchase {
  _id: string;
  userId: { id: string; name: string; email: string };
  serialNo: string;
  company: string;
  carModel: string;
  engineNumber: string;
  chasisNumber: string;
  registration: string;
  isNew: boolean;
  horsePower: string;
  color: string;
  invoiceName?: string;
  invoiceDate?: string;
  receiveDate?: string;
  invoiceReceived: boolean;
  invoiceDelivered: boolean;
  warrantyBook: boolean;
  warrantyBookDelivered: boolean;
  sphereKey: boolean;
  document: boolean;
  purchaseAmount: number;
  attachedDocuments?: string[];
  purchaseFrom: string;
  witness: string;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TPurchaseCreateRequest {
  userId: string;
  serialNo: string;
  company: string;
  carModel: string;
  engineNumber: string;
  chasisNumber: string;
  registration: string;
  isNew?: boolean;
  horsePower: string;
  color: string;
  invoiceName?: string;
  invoiceDate?: string;
  receiveDate?: string;
  invoiceReceived?: boolean;
  invoiceDelivered?: boolean;
  warrantyBook?: boolean;
  warrantyBookDelivered?: boolean;
  sphereKey?: boolean;
  document?: boolean;
  purchaseAmount: number;
  attachedDocuments?: string[];
  purchaseFrom: {
    id:string,
    name:string,
  },
  witness: {
    id:string,
    name: string,
  },
  note?: string;
}

export interface TPurchaseResponse {
  success: boolean;
  message: string;
  data: IPurchase | null;
}

export interface TPurchaseListResponse {
  success: boolean;
  message: string;
  data: {
    purchases: IPurchase[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

export type TPurchaseCreateService = (
  data: TPurchaseCreateRequest
) => Promise<TPurchaseResponse>;

export type TPurchaseListParams = {
  page?: number;
  limit?: number;
  search?: string;
  company?: string;
  carModel?: string;
  isNew?: boolean | string;
  isSold?:boolean,
};

export type TPurchaseListService = (
  params?: TPurchaseListParams
) => Promise<TPurchaseListResponse>;
