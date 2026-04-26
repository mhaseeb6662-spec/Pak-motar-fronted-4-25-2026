// Static sale records storage (no backend integration)

interface SaleRecord {
  id: string;
  date: string;
  buyer: { id: string; name: string };
  witness: { id: string; name: string };
  car: {
    id: string;
    serialNo: string;
    company: string;
    model: string;
    registration: string;
  };
  extraKeys: boolean;
  documents: boolean;
  numberPlates: boolean;
  amount: number;
  note: string;
  attachedDocuments: File[];
}

// Initialize with static sample data
let saleRecords: SaleRecord[] = [
  {
    id: "sale-1",
    date: "2024-01-15",
    buyer: { id: "1", name: "John Doe" },
    witness: { id: "1", name: "Witness One" },
    car: {
      id: "1",
      serialNo: "SN001",
      company: "Toyota",
      model: "Corolla",
      registration: "ABC-123",
    },
    extraKeys: true,
    documents: true,
    numberPlates: true,
    amount: 2500000,
    note: "Sold in excellent condition. All documents verified.",
    attachedDocuments: [],
  },
  {
    id: "sale-2",
    date: "2024-01-20",
    buyer: { id: "2", name: "Jane Smith" },
    witness: { id: "2", name: "Witness Two" },
    car: {
      id: "2",
      serialNo: "SN002",
      company: "Honda",
      model: "Civic",
      registration: "XYZ-456",
    },
    extraKeys: false,
    documents: true,
    numberPlates: true,
    amount: 3200000,
    note: "Quick sale. Payment received in full.",
    attachedDocuments: [],
  },
  {
    id: "sale-3",
    date: "2024-02-05",
    buyer: { id: "3", name: "Ahmed Ali" },
    witness: { id: "3", name: "Witness Three" },
    car: {
      id: "3",
      serialNo: "SN003",
      company: "Suzuki",
      model: "Swift",
      registration: "DEF-789",
    },
    extraKeys: true,
    documents: true,
    numberPlates: false,
    amount: 1800000,
    note: "Used vehicle. Minor scratches on rear bumper.",
    attachedDocuments: [],
  },
  {
    id: "sale-4",
    date: "2024-02-12",
    buyer: { id: "1", name: "John Doe" },
    witness: { id: "1", name: "Witness One" },
    car: {
      id: "1",
      serialNo: "SN001",
      company: "Toyota",
      model: "Corolla",
      registration: "ABC-123",
    },
    extraKeys: true,
    documents: false,
    numberPlates: true,
    amount: 2100000,
    note: "Second sale to same buyer. Loyal customer.",
    attachedDocuments: [],
  },
  {
    id: "sale-5",
    date: "2024-02-18",
    buyer: { id: "2", name: "Jane Smith" },
    witness: { id: "2", name: "Witness Two" },
    car: {
      id: "2",
      serialNo: "SN002",
      company: "Honda",
      model: "Civic",
      registration: "XYZ-456",
    },
    extraKeys: true,
    documents: true,
    numberPlates: true,
    amount: 3500000,
    note: "Premium model. All accessories included.",
    attachedDocuments: [],
  },
];

export const getSaleRecords = (): SaleRecord[] => {
  return saleRecords;
};

export const addSaleRecord = (record: SaleRecord) => {
  saleRecords.push(record);
};

export const updateSaleRecord = (id: string, updatedRecord: SaleRecord) => {
  const index = saleRecords.findIndex((r) => r.id === id);
  if (index !== -1) {
    saleRecords[index] = updatedRecord;
  }
};

export const deleteSaleRecord = (id: string) => {
  saleRecords = saleRecords.filter((r) => r.id !== id);
};

export type { SaleRecord };
