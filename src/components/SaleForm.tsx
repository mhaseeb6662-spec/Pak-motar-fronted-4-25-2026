import React, { useState } from "react";
import { usePersons, useCreatePerson, usePersonById } from "../hooks/person";
import { usePurchases } from "../hooks/purchase";
import { useCreateSale } from "../hooks/sale";
import { toastSuccess, toastError } from "../utils/toast";
import type { IPerson } from "../types/person";
import type { IPurchase } from "../types/purchase";
import EntityManagement from "./EntityManagement";
import type { DynamicField } from "../pages/models/dynamicFieldsModal";

type SaleTab = "cash" | "credit" | "trade";

// ─── Payment Entry ────────────────────────────────────────────────────────────
interface PaymentEntry {
  date: string;
  amount: string;
  method: "cash" | "bank" | "";
  bankName: string;
  note: string;
}

// ─── Bank Options ─────────────────────────────────────────────────────────────
const BANK_OPTIONS = [
  "Meezan Bank",
  "HBL (Habib Bank Limited)",
  "UBL (United Bank Limited)",
  "MCB Bank",
  "Allied Bank",
  "Bank Alfalah",
  "Faysal Bank",
  "Askari Bank",
  "Standard Chartered",
  "Silk Bank",
  "JS Bank",
  "Summit Bank",
  "Bank Al-Habib",
  "Soneri Bank",
  "NIB Bank",
  "Other",
];

// ─── Inline Image Upload ──────────────────────────────────────────────────────
const InlineImageUpload: React.FC<{
  images: File[];
  setImages: React.Dispatch<React.SetStateAction<File[]>>;
}> = ({ images, setImages }) => (
  <div className="flex flex-wrap items-center gap-3 mt-2">
    {images.map((file, index) => (
      <div key={index} className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-gray-200 shadow-sm group">
        <img src={URL.createObjectURL(file)} alt="preview" className="w-full h-full object-cover" />
        <button
          type="button"
          onClick={() => setImages(prev => prev.filter((_, i) => i !== index))}
          className="absolute inset-0 w-full h-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-lg font-bold"
        >
          ×
        </button>
      </div>
    ))}
    <label className="relative cursor-pointer">
      <input
        type="file"
        accept="image/*"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) setImages(prev => [...prev, file]);
          e.target.value = "";
        }}
      />
      <div className="flex items-center gap-1.5 px-3 py-2 bg-purple-50 border-2 border-dashed border-purple-300 text-purple-700 text-xs font-semibold rounded-xl hover:bg-purple-100 hover:border-purple-400 transition-all duration-200 whitespace-nowrap select-none">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        Add Image
      </div>
    </label>
  </div>
);

// ─── Payment Entry Table (Purchase Form style) ────────────────────────────────
const PaymentEntryTable: React.FC<{
  entries: PaymentEntry[];
  onAdd: () => void;
  onUpdate: (index: number, field: keyof PaymentEntry, value: string) => void;
  onRemove: (index: number) => void;
  totalAmount?: number;
}> = ({ entries, onAdd, onUpdate, onRemove, totalAmount }) => {
  const totalPaid = entries.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const remaining = totalAmount !== undefined ? totalAmount - totalPaid : undefined;

  return (
    <div className="space-y-3">
      {totalAmount !== undefined && (
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5 text-center">
            <p className="text-xs text-blue-500 font-medium mb-0.5">Total Amount</p>
            <p className="text-base font-bold text-blue-700">{totalAmount.toLocaleString()}</p>
          </div>
          <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-2.5 text-center">
            <p className="text-xs text-green-500 font-medium mb-0.5">Total Paid</p>
            <p className="text-base font-bold text-green-700">{totalPaid.toLocaleString()}</p>
          </div>
          <div className={`${(remaining ?? 0) > 0 ? "bg-red-50 border-red-100" : "bg-green-50 border-green-100"} border rounded-xl px-4 py-2.5 text-center`}>
            <p className={`text-xs font-medium mb-0.5 ${(remaining ?? 0) > 0 ? "text-red-500" : "text-green-500"}`}>Remaining</p>
            <p className={`text-base font-bold ${(remaining ?? 0) > 0 ? "text-red-700" : "text-green-700"}`}>
              {(remaining ?? 0).toLocaleString()}
            </p>
          </div>
        </div>
      )}

      <div className="border border-gray-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[620px]">
            <thead>
              <tr className="bg-gradient-to-r from-slate-50 to-gray-50">
                <th className="text-left px-3 py-2.5 font-semibold text-gray-600 border-b border-gray-200 text-xs">Date</th>
                <th className="text-left px-3 py-2.5 font-semibold text-gray-600 border-b border-gray-200 text-xs">Amount</th>
                <th className="text-left px-3 py-2.5 font-semibold text-gray-600 border-b border-gray-200 text-xs">Method</th>
                <th className="text-left px-3 py-2.5 font-semibold text-gray-600 border-b border-gray-200 text-xs">Bank Name</th>
                <th className="text-left px-3 py-2.5 font-semibold text-gray-600 border-b border-gray-200 text-xs">Note</th>
                <th className="px-3 py-2.5 border-b border-gray-200 text-xs w-10"></th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-gray-300 text-sm select-none">
                    No payment entries yet — click "+ Add Entry" below
                  </td>
                </tr>
              ) : (
                entries.map((entry, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-2 py-1.5">
                      <input
                        type="date"
                        value={entry.date}
                        onChange={(e) => onUpdate(index, "date", e.target.value)}
                        className="h-8 px-2 bg-gray-50 border-2 border-gray-200 rounded-lg text-xs w-full focus:bg-white focus:border-blue-500 outline-none transition-all"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        value={entry.amount}
                        onChange={(e) => onUpdate(index, "amount", e.target.value)}
                        placeholder="0"
                        className="h-8 px-2 bg-gray-50 border-2 border-gray-200 rounded-lg text-xs w-24 focus:bg-white focus:border-blue-500 outline-none transition-all"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <select
                        value={entry.method}
                        onChange={(e) => {
                          onUpdate(index, "method", e.target.value);
                          if (e.target.value !== "bank") onUpdate(index, "bankName", "");
                        }}
                        className="h-8 px-2 bg-gray-50 border-2 border-gray-200 rounded-lg text-xs focus:bg-white focus:border-blue-500 outline-none transition-all"
                      >
                        <option value="">Select</option>
                        <option value="cash">💵 Cash</option>
                        <option value="bank">🏦 Bank</option>
                      </select>
                    </td>
                    <td className="px-2 py-1.5">
                      {entry.method === "bank" ? (
                        <select
                          value={entry.bankName ?? ""}
                          onChange={(e) => onUpdate(index, "bankName", e.target.value)}
                          className="h-8 px-2 bg-gray-50 border-2 border-blue-200 rounded-lg text-xs focus:bg-white focus:border-blue-500 outline-none transition-all min-w-[140px]"
                        >
                          <option value="">Select Bank</option>
                          {BANK_OPTIONS.map((b) => (
                            <option key={b} value={b}>{b}</option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-xs text-gray-300 px-2">—</span>
                      )}
                    </td>
                    <td className="px-2 py-1.5">
                      <input
                        type="text"
                        value={entry.note}
                        onChange={(e) => onUpdate(index, "note", e.target.value)}
                        placeholder="Note..."
                        className="h-8 px-2 bg-gray-50 border-2 border-gray-200 rounded-lg text-xs w-full focus:bg-white focus:border-blue-500 outline-none transition-all"
                      />
                    </td>
                    <td className="px-2 py-1.5 text-center">
                      <button
                        type="button"
                        onClick={() => onRemove(index)}
                        className="w-6 h-6 flex items-center justify-center text-red-400 hover:text-red-600 transition-colors mx-auto"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between px-4 py-2.5 bg-gradient-to-r from-slate-50 to-gray-50 border-t border-gray-200">
          <span className="text-sm font-semibold text-gray-700">
            Total Paid: <span className="text-blue-700">{totalPaid.toLocaleString()}</span>
          </span>
          <button
            type="button"
            onClick={onAdd}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add Entry
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Icons ──────────────────────────────────────────────────────────────────────
const PlusIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);
const SearchIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
  </svg>
);
const ClearIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const ViewIcon = () => (
  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

// ── Section Card ────────────────────────────────────────────────────────────────
const Section: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({
  title, children, className = "",
}) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    <div className="bg-gradient-to-r from-slate-50 to-gray-50 px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100">
      <h3 className="text-base sm:text-lg font-bold text-gray-800 flex items-center gap-2">
        <div className="w-1 h-5 sm:h-6 bg-blue-500 rounded-full flex-shrink-0"></div>
        {title}
      </h3>
    </div>
    <div className="p-4 sm:p-6">{children}</div>
  </div>
);

// ── SubSection (Purchase Form style) ──────────────────────────────────────────
const SubSection: React.FC<{ title: string; icon?: string; children: React.ReactNode }> = ({
  title, icon, children,
}) => (
  <div className="rounded-xl border border-gray-200 overflow-hidden">
    <div className="bg-gradient-to-r from-blue-50 to-sky-50 px-4 py-3 border-b border-blue-100 flex items-center gap-2">
      {icon && <span className="text-base">{icon}</span>}
      <h4 className="text-sm font-bold text-blue-800">{title}</h4>
    </div>
    <div className="p-4">{children}</div>
  </div>
);

// ── Icon Button ────────────────────────────────────────────────────────────────
const IconBtn = ({
  onClick, title, children, disabled,
}: {
  onClick?: () => void;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    disabled={disabled}
    className="w-8 h-8 flex items-center justify-center border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-600 flex-shrink-0 disabled:opacity-40 transition-colors"
  >
    {children}
  </button>
);

// ── Select Row ─────────────────────────────────────────────────────────────────
const SelectRow = ({
  label, value, onChange, onClear, onView, onAdd, options, loading,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  onClear: () => void;
  onView?: () => void;
  onAdd?: () => void;
  options: { id: string; label: string }[];
  loading?: boolean;
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center border-b border-gray-100 py-2 gap-2">
    <span className="text-sm font-semibold text-gray-700 sm:w-36 flex-shrink-0">{label}</span>
    <div className="flex items-center gap-2 flex-1 min-w-0">
      <div className="relative flex-1 min-w-0">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-10 px-3 pr-8 bg-gray-50 border-2 border-gray-200 rounded-xl text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all appearance-none cursor-pointer"
        >
          <option value=""></option>
          {loading ? (
            <option disabled>Loading...</option>
          ) : (
            options.map((o) => (
              <option key={o.id} value={o.id}>{o.label}</option>
            ))
          )}
        </select>
        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      <div className="flex gap-1 flex-shrink-0">
        <IconBtn onClick={onAdd} title="Add"><PlusIcon /></IconBtn>
        <IconBtn title="Search"><SearchIcon /></IconBtn>
        <IconBtn onClick={onClear} title="Clear"><ClearIcon /></IconBtn>
        <IconBtn onClick={onView} title="View" disabled={!onView}><ViewIcon /></IconBtn>
      </div>
    </div>
  </div>
);

// ── makeEntryHandlers ─────────────────────────────────────────────────────────
const makeEntryHandlers = (
  entries: PaymentEntry[],
  setEntries: React.Dispatch<React.SetStateAction<PaymentEntry[]>>
) => ({
  add: () => setEntries(prev => [
    ...prev,
    { date: new Date().toISOString().split("T")[0], amount: "", method: "" as const, bankName: "", note: "" },
  ]),
  update: (index: number, field: keyof PaymentEntry, value: string) =>
    setEntries(prev => { const c = [...prev]; c[index] = { ...c[index], [field]: value }; return c; }),
  remove: (index: number) =>
    setEntries(prev => prev.filter((_, i) => i !== index)),
});

// ══════════════════════════════════════════════════════════════════════════════
const SaleForm: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SaleTab>("cash");

  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [selectedBuyer, setSelectedBuyer] = useState<IPerson | null>(null);
  const [selectedWitness, setSelectedWitness] = useState<IPerson | null>(null);
  const [selectedCar, setSelectedCar] = useState<IPurchase | null>(null);
  const [extraKeys, setExtraKeys] = useState(false);
  const [documents, setDocuments] = useState(false);
  const [numberPlates, setNumberPlates] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const [showBuyerDetails, setShowBuyerDetails] = useState(false);
  const [showWitnessDetails, setShowWitnessDetails] = useState(false);
  const [showCarDetails, setShowCarDetails] = useState(false);
  const [addPersonPopup, setAddPersonPopup] = useState(false);

  const [receivedAmount, setReceivedAmount] = useState("");
  const [installmentMonths, setInstallmentMonths] = useState<number>(0);
  const [installments, setInstallments] = useState<{ amount: string; date: string }[]>([]);

  // ── Cash tab state ────────────────────────────────────────────────────────
  const [cashSelectedSeller, setCashSelectedSeller] = useState<IPerson | null>(null);
  const [cashSelectedSellerWitness, setCashSelectedSellerWitness] = useState<IPerson | null>(null);
  const [cashSelectedPurchasedFrom, setCashSelectedPurchasedFrom] = useState<IPurchase | null>(null);
  const [cashSelectedCarWitness, setCashSelectedCarWitness] = useState<IPerson | null>(null);
  const [cashAmountInWords, setCashAmountInWords] = useState("Zero");
  // Payment Schedule state — Cash (Purchase Form style)
  const [cashPaymentType, setCashPaymentType] = useState<"full" | "credit">("full");
  const [cashFullPaymentEntries, setCashFullPaymentEntries] = useState<PaymentEntry[]>([]);
  const [cashCreditPaidAmount, setCashCreditPaidAmount] = useState("");
  const [cashCreditEntries, setCashCreditEntries] = useState<PaymentEntry[]>([]);
  const [cashImages, setCashImages] = useState<File[]>([]);

  // ── Credit tab state ──────────────────────────────────────────────────────
  const [creditSelectedSeller, setCreditSelectedSeller] = useState<IPerson | null>(null);
  const [creditSelectedSellerWitness, setCreditSelectedSellerWitness] = useState<IPerson | null>(null);
  const [creditSelectedPurchasedFrom, setCreditSelectedPurchasedFrom] = useState<IPurchase | null>(null);
  const [creditSelectedCarWitness, setCreditSelectedCarWitness] = useState<IPerson | null>(null);
  const [creditAmountInWords, setCreditAmountInWords] = useState("Zero");
  // Payment Schedule state — Credit (Purchase Form style)
  const [creditPaymentType, setCreditPaymentType] = useState<"full" | "credit">("credit");
  const [creditFullPaymentEntries, setCreditFullPaymentEntries] = useState<PaymentEntry[]>([]);
  const [creditCreditPaidAmount, setCreditCreditPaidAmount] = useState("");
  const [creditCreditEntries, setCreditCreditEntries] = useState<PaymentEntry[]>([]);
  const [creditImages, setCreditImages] = useState<File[]>([]);

  // ── Trade tab state ───────────────────────────────────────────────────────
  const [tradeImages, setTradeImages] = useState<File[]>([]);

  // ── Handlers for payment entry tables ────────────────────────────────────
  const cashFullHandlers = makeEntryHandlers(cashFullPaymentEntries, setCashFullPaymentEntries);
  const cashCreditHandlers = makeEntryHandlers(cashCreditEntries, setCashCreditEntries);
  const creditFullHandlers = makeEntryHandlers(creditFullPaymentEntries, setCreditFullPaymentEntries);
  const creditCreditHandlers = makeEntryHandlers(creditCreditEntries, setCreditCreditEntries);

  const numberToWords = (num: number): string => {
    if (num === 0) return "Zero";
    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
      "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    const convert = (n: number): string => {
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
      if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + convert(n % 100) : "");
      if (n < 100000) return convert(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + convert(n % 1000) : "");
      if (n < 10000000) return convert(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + convert(n % 100000) : "");
      return convert(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + convert(n % 10000000) : "");
    };
    return convert(Math.floor(num));
  };

  const { data: personsData, isLoading: personsLoading } = usePersons({ limit: 1000, search: undefined });
  const { data: purchasesData, isLoading: purchasesLoading } = usePurchases({ limit: 1000 });
  const createSaleMutation = useCreateSale();
  const { data: buyerDetailsData } = usePersonById(showBuyerDetails ? selectedBuyer?._id || null : null);
  const { data: witnessDetailsData } = usePersonById(showWitnessDetails ? selectedWitness?._id || null : null);

  const persons = personsData?.data?.persons || [];
  const purchases = purchasesData?.data?.purchases || [];

  const personOptions = persons.map(p => ({ id: p._id, label: `${p.name || "N/A"}${p.phone1 ? ` (${p.phone1})` : ""}` }));
  const purchaseOptions = purchases.map(p => ({ id: p._id, label: `${p.company} ${p.carModel} (${p.registration}) - ${p.serialNo}` }));
  const purchaseOptionsShort = purchases.map(p => ({ id: p._id, label: `${p.company} ${p.carModel} (${p.registration})` }));

  const totalAmount = Number(amount || 0);

  const buildPaymentDetails = () => {
    if (activeTab === "cash") {
      if (cashPaymentType === "full") {
        return { type: "full", receivedAmount: totalAmount, remainingAmount: 0 };
      }
      return {
        type: "credit",
        receivedAmount: Number(cashCreditPaidAmount),
        remainingAmount: Math.max(0, totalAmount - Number(cashCreditPaidAmount)),
      };
    }
    if (activeTab === "credit") {
      if (creditPaymentType === "full") {
        return { type: "full", receivedAmount: totalAmount, remainingAmount: 0 };
      }
      return {
        type: "credit",
        receivedAmount: Number(creditCreditPaidAmount),
        remainingAmount: Math.max(0, totalAmount - Number(creditCreditPaidAmount)),
      };
    }
    // trade
    return {
      type: "installment",
      receivedAmount: Number(receivedAmount),
      remainingAmount: Math.max(0, totalAmount - Number(receivedAmount)),
      installments: installments.map(i => ({ amount: Number(i.amount), date: i.date })),
    };
  };

  const handleSaleCar = async () => {
    if (!selectedBuyer || !selectedWitness || !selectedCar || !amount) {
      toastError("Please fill all required fields");
      return;
    }
    try {
      await createSaleMutation.mutateAsync({
        paymentDetails: buildPaymentDetails(),
        date,
        buyer: { id: selectedBuyer._id, name: selectedBuyer.name || "" },
        witness: { id: selectedWitness._id, name: selectedWitness.name || "" },
        car: {
          id: selectedCar._id,
          serialNo: selectedCar.serialNo,
          company: selectedCar.company,
          model: selectedCar.carModel,
          registration: selectedCar.registration,
        },
        extraKeys, documents, numberPlates,
        amount: parseFloat(amount),
        note: note || undefined,
        attachedDocuments: [],
      });
      handleCancel();
      toastSuccess("Sale created successfully!");
    } catch (error: any) {
      toastError(error?.response?.data?.message || error?.message || "Failed to create sale");
    }
  };

  const handleCancel = () => {
    setDate(new Date().toISOString().split("T")[0]);
    setSelectedBuyer(null); setSelectedWitness(null); setSelectedCar(null);
    setExtraKeys(false); setDocuments(false); setNumberPlates(false);
    setAmount(""); setNote("");
    setReceivedAmount(""); setInstallmentMonths(0); setInstallments([]);

    setCashSelectedSeller(null); setCashSelectedSellerWitness(null);
    setCashSelectedPurchasedFrom(null); setCashSelectedCarWitness(null);
    setCashAmountInWords("Zero");
    setCashPaymentType("full"); setCashFullPaymentEntries([]); setCashCreditPaidAmount(""); setCashCreditEntries([]);
    setCashImages([]);

    setCreditSelectedSeller(null); setCreditSelectedSellerWitness(null);
    setCreditSelectedPurchasedFrom(null); setCreditSelectedCarWitness(null);
    setCreditAmountInWords("Zero");
    setCreditPaymentType("credit"); setCreditFullPaymentEntries([]); setCreditCreditPaidAmount(""); setCreditCreditEntries([]);
    setCreditImages([]);

    setTradeImages([]);
  };

  const inputClass = "w-full px-4 py-2.5 bg-gray-50 border-2 border-gray-200 rounded-xl text-sm focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200";
  const labelClass = "block text-sm font-semibold text-gray-700 mb-1.5";

  // ── Shared Payment Schedule Section (Purchase Form style) ─────────────────
  const renderPaymentSchedule = (config: {
    tabKey: "cash" | "credit";
    paymentType: "full" | "credit";
    setPaymentType: (v: "full" | "credit") => void;
    fullPaymentEntries: PaymentEntry[];
    fullHandlers: ReturnType<typeof makeEntryHandlers>;
    creditPaidAmount: string;
    setCreditPaidAmount: (v: string) => void;
    creditEntries: PaymentEntry[];
    creditHandlers: ReturnType<typeof makeEntryHandlers>;
    images: File[];
    setImages: React.Dispatch<React.SetStateAction<File[]>>;
  }) => {
    const creditPaid = Number(config.creditPaidAmount) || 0;

    return (
      <Section title="Payment Schedule">
        <div className="space-y-5">

          {/* Total Amount */}
          <div className="max-w-xs">
            <label className={labelClass}>Total Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (config.tabKey === "cash") setCashAmountInWords(e.target.value ? numberToWords(Number(e.target.value)) : "Zero");
                else setCreditAmountInWords(e.target.value ? numberToWords(Number(e.target.value)) : "Zero");
              }}
              min="0"
              placeholder="Enter total amount"
              className={inputClass}
            />
          </div>

          {/* Amount in Words */}
          <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-100 rounded-xl">
            <span className="text-xs font-semibold text-blue-600 flex-shrink-0 mt-0.5">In Words:</span>
            <span className="text-sm text-blue-700 italic">
              {config.tabKey === "cash" ? cashAmountInWords : creditAmountInWords}
            </span>
          </div>

          {/* Payment Type Toggle */}
          <div>
            <label className={`${labelClass} mb-2`}>Payment Type</label>
            <div className="flex gap-3">
              {[
                { val: "full" as const, label: "✅ Full Payment" },
                { val: "credit" as const, label: "🔄 Credit" },
              ].map(({ val, label }) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => config.setPaymentType(config.paymentType === val ? "full" : val)}
                  className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${
                    config.paymentType === val
                      ? "border-blue-500 bg-blue-50 text-blue-700"
                      : "border-gray-200 bg-white text-gray-600 hover:border-blue-300"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Full Payment Panel */}
          {config.paymentType === "full" && (
            <div className="p-4 bg-green-50 border-2 border-green-200 rounded-xl space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-base">✅</span>
                <span className="text-sm font-bold text-green-800">Full Payment Entries</span>
                <span className="text-xs text-green-600 ml-auto">
                  Remaining:{" "}
                  <strong>
                    {(
                      totalAmount -
                      config.fullPaymentEntries.reduce((s, e) => s + (Number(e.amount) || 0), 0)
                    ).toLocaleString()}
                  </strong>
                </span>
              </div>
              <PaymentEntryTable
                entries={config.fullPaymentEntries}
                onAdd={config.fullHandlers.add}
                onUpdate={config.fullHandlers.update}
                onRemove={config.fullHandlers.remove}
                totalAmount={totalAmount || undefined}
              />
            </div>
          )}

          {/* Credit Payment Panel */}
          {config.paymentType === "credit" && (
            <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-xl space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-base">🔄</span>
                <span className="text-sm font-bold text-orange-800">Credit Payment Details</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Total Amount</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="e.g. 5000000"
                    className="w-full h-10 px-3 bg-white border-2 border-orange-200 rounded-xl text-sm focus:border-blue-500 outline-none transition-all"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount Paid So Far</label>
                  <input
                    type="number"
                    value={config.creditPaidAmount}
                    onChange={(e) => config.setCreditPaidAmount(e.target.value)}
                    placeholder="e.g. 1200000"
                    className="w-full h-10 px-3 bg-white border-2 border-orange-200 rounded-xl text-sm focus:border-blue-500 outline-none transition-all"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1.5">Remaining</label>
                  <div className={`h-10 px-3 rounded-xl border-2 flex items-center text-sm font-bold ${
                    totalAmount - creditPaid > 0
                      ? "bg-red-50 border-red-200 text-red-700"
                      : "bg-green-50 border-green-200 text-green-700"
                  }`}>
                    {Math.max(0, totalAmount - creditPaid).toLocaleString()}
                  </div>
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-orange-700 mb-2">
                  Payment History — Add each installment/payment as it is received:
                </p>
                <PaymentEntryTable
                  entries={config.creditEntries}
                  onAdd={config.creditHandlers.add}
                  onUpdate={config.creditHandlers.update}
                  onRemove={config.creditHandlers.remove}
                  totalAmount={totalAmount || undefined}
                />
              </div>
            </div>
          )}

          {/* Images */}
          <InlineImageUpload images={config.images} setImages={config.setImages} />
        </div>
      </Section>
    );
  };

  // ── Main tab renderer ─────────────────────────────────────────────────────
  const renderCompactTab = (config: {
    tabKey: "cash" | "credit";
    amountInWords: string;
    selectedSeller: IPerson | null;
    setSelectedSeller: (p: IPerson | null) => void;
    selectedSellerWitness: IPerson | null;
    setSelectedSellerWitness: (p: IPerson | null) => void;
    selectedPurchasedFrom: IPurchase | null;
    setSelectedPurchasedFrom: (p: IPurchase | null) => void;
    selectedCarWitness: IPerson | null;
    setSelectedCarWitness: (p: IPerson | null) => void;
    paymentType: "full" | "credit";
    setPaymentType: (v: "full" | "credit") => void;
    fullPaymentEntries: PaymentEntry[];
    fullHandlers: ReturnType<typeof makeEntryHandlers>;
    creditPaidAmount: string;
    setCreditPaidAmount: (v: string) => void;
    creditEntries: PaymentEntry[];
    creditHandlers: ReturnType<typeof makeEntryHandlers>;
    images: File[];
    setImages: React.Dispatch<React.SetStateAction<File[]>>;
  }) => (
    <div className="space-y-4 sm:space-y-5">
      {/* Buyer & Witness */}
      <Section title="Buyer & Witness">
        <SelectRow
          label="Select Buyer"
          value={selectedBuyer?._id || ""}
          onChange={(v) => setSelectedBuyer(persons.find(p => p._id === v) || null)}
          onClear={() => setSelectedBuyer(null)}
          onView={selectedBuyer ? () => setShowBuyerDetails(true) : undefined}
          onAdd={() => setAddPersonPopup(true)}
          options={personOptions}
          loading={personsLoading}
        />
        <SelectRow
          label="Select Witness"
          value={selectedWitness?._id || ""}
          onChange={(v) => setSelectedWitness(persons.find(p => p._id === v) || null)}
          onClear={() => setSelectedWitness(null)}
          onView={selectedWitness ? () => setShowWitnessDetails(true) : undefined}
          onAdd={() => setAddPersonPopup(true)}
          options={personOptions}
          loading={personsLoading}
        />
      </Section>

      {/* Seller & Seller Witness */}
      <Section title="Seller & Seller Witness">
        <SelectRow
          label="Select Seller"
          value={config.selectedSeller?._id || ""}
          onChange={(v) => config.setSelectedSeller(persons.find(p => p._id === v) || null)}
          onClear={() => config.setSelectedSeller(null)}
          onAdd={() => setAddPersonPopup(true)}
          options={personOptions}
          loading={personsLoading}
        />
        <SelectRow
          label="Select Witness"
          value={config.selectedSellerWitness?._id || ""}
          onChange={(v) => config.setSelectedSellerWitness(persons.find(p => p._id === v) || null)}
          onClear={() => config.setSelectedSellerWitness(null)}
          onAdd={() => setAddPersonPopup(true)}
          options={personOptions}
          loading={personsLoading}
        />
      </Section>

      {/* Car Details */}
      <Section title="Car Details">
        <SelectRow
          label="Select Car"
          value={selectedCar?._id || ""}
          onChange={(v) => setSelectedCar(purchases.find(p => p._id === v) || null)}
          onClear={() => setSelectedCar(null)}
          onView={selectedCar ? () => setShowCarDetails(true) : undefined}
          onAdd={() => {}}
          options={purchaseOptions}
          loading={purchasesLoading}
        />
        <SelectRow
          label="Purchased From"
          value={config.selectedPurchasedFrom?._id || ""}
          onChange={(v) => config.setSelectedPurchasedFrom(purchases.find(p => p._id === v) || null)}
          onClear={() => config.setSelectedPurchasedFrom(null)}
          onAdd={() => {}}
          options={purchaseOptionsShort}
          loading={purchasesLoading}
        />
        <SelectRow
          label="Witness"
          value={config.selectedCarWitness?._id || ""}
          onChange={(v) => config.setSelectedCarWitness(persons.find(p => p._id === v) || null)}
          onClear={() => config.setSelectedCarWitness(null)}
          onAdd={() => setAddPersonPopup(true)}
          options={personOptions}
          loading={personsLoading}
        />
      </Section>

      {/* Date & Note */}
      <Section title="Date & Note">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-3">
          <div>
            <label className={labelClass}>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Note</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            placeholder="Enter any additional notes..."
            className={`${inputClass} resize-none`}
          />
        </div>
      </Section>

      {/* Payment Schedule — Purchase Form Style */}
      {renderPaymentSchedule({
        tabKey: config.tabKey,
        paymentType: config.paymentType,
        setPaymentType: config.setPaymentType,
        fullPaymentEntries: config.fullPaymentEntries,
        fullHandlers: config.fullHandlers,
        creditPaidAmount: config.creditPaidAmount,
        setCreditPaidAmount: config.setCreditPaidAmount,
        creditEntries: config.creditEntries,
        creditHandlers: config.creditHandlers,
        images: config.images,
        setImages: config.setImages,
      })}

      {/* Bottom Buttons */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-2">
        <button
          type="button"
          onClick={handleCancel}
          className="px-4 py-3 sm:py-3.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all text-sm sm:text-base"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleSaleCar}
          disabled={createSaleMutation.isPending}
          className="px-4 py-3 sm:py-3.5 bg-gradient-to-r from-blue-600 to-sky-600 text-white font-bold rounded-2xl hover:from-blue-700 hover:to-sky-700 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 text-sm sm:text-base shadow-lg"
        >
          {createSaleMutation.isPending ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Creating...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Sale Car
            </>
          )}
        </button>
      </div>
    </div>
  );

  const tabs: { key: SaleTab; label: string }[] = [
    { key: "cash", label: "Cash Sale" },
    { key: "credit", label: "Credit Sale" },
    { key: "trade", label: "Trade Sale" },
  ];

  const handleInstallmentMonthsChange = (months: number) => {
    setInstallmentMonths(months);
    const remaining = Math.max(0, totalAmount - Number(receivedAmount));
    const perMonth = remaining ? (remaining / months).toFixed(0) : "";
    const baseDate = new Date();
    setInstallments(Array.from({ length: months }, (_, i) => {
      const d = new Date(baseDate);
      d.setMonth(baseDate.getMonth() + i);
      return { amount: perMonth, date: d.toISOString().split("T")[0] };
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100 py-6 sm:py-8 px-3 sm:px-4">
      <div className="max-w-5xl mx-auto">

        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 mb-5 sm:mb-6 bg-white rounded-t-2xl overflow-hidden shadow-sm">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => { setActiveTab(tab.key); handleCancel(); }}
              className={`flex-1 px-3 sm:px-6 py-3 sm:py-3.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors focus:outline-none ${
                activeTab === tab.key
                  ? "border-blue-600 text-blue-600 bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Cash Tab ── */}
        {activeTab === "cash" && renderCompactTab({
          tabKey: "cash",
          amountInWords: cashAmountInWords,
          selectedSeller: cashSelectedSeller,
          setSelectedSeller: setCashSelectedSeller,
          selectedSellerWitness: cashSelectedSellerWitness,
          setSelectedSellerWitness: setCashSelectedSellerWitness,
          selectedPurchasedFrom: cashSelectedPurchasedFrom,
          setSelectedPurchasedFrom: setCashSelectedPurchasedFrom,
          selectedCarWitness: cashSelectedCarWitness,
          setSelectedCarWitness: setCashSelectedCarWitness,
          paymentType: cashPaymentType,
          setPaymentType: setCashPaymentType,
          fullPaymentEntries: cashFullPaymentEntries,
          fullHandlers: cashFullHandlers,
          creditPaidAmount: cashCreditPaidAmount,
          setCreditPaidAmount: setCashCreditPaidAmount,
          creditEntries: cashCreditEntries,
          creditHandlers: cashCreditHandlers,
          images: cashImages,
          setImages: setCashImages,
        })}

        {/* ── Credit Tab ── */}
        {activeTab === "credit" && renderCompactTab({
          tabKey: "credit",
          amountInWords: creditAmountInWords,
          selectedSeller: creditSelectedSeller,
          setSelectedSeller: setCreditSelectedSeller,
          selectedSellerWitness: creditSelectedSellerWitness,
          setSelectedSellerWitness: setCreditSelectedSellerWitness,
          selectedPurchasedFrom: creditSelectedPurchasedFrom,
          setSelectedPurchasedFrom: setCreditSelectedPurchasedFrom,
          selectedCarWitness: creditSelectedCarWitness,
          setSelectedCarWitness: setCreditSelectedCarWitness,
          paymentType: creditPaymentType,
          setPaymentType: setCreditPaymentType,
          fullPaymentEntries: creditFullPaymentEntries,
          fullHandlers: creditFullHandlers,
          creditPaidAmount: creditCreditPaidAmount,
          setCreditPaidAmount: setCreditCreditPaidAmount,
          creditEntries: creditCreditEntries,
          creditHandlers: creditCreditHandlers,
          images: creditImages,
          setImages: setCreditImages,
        })}

        {/* ── Trade Tab ── */}
        {activeTab === "trade" && (
          <div className="space-y-4 sm:space-y-5">
            <Section title="Buyer & Car">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Date</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Select Buyer</label>
                  <div className="relative">
                    <select value={selectedBuyer?._id || ""} onChange={(e) => setSelectedBuyer(persons.find(p => p._id === e.target.value) || null)} className={`${inputClass} appearance-none pr-9`}>
                      <option value="">Select a buyer</option>
                      {persons.map(p => <option key={p._id} value={p._id}>{p.name}{p.phone1 ? ` (${p.phone1})` : ""}</option>)}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Select Witness</label>
                  <div className="relative">
                    <select value={selectedWitness?._id || ""} onChange={(e) => setSelectedWitness(persons.find(p => p._id === e.target.value) || null)} className={`${inputClass} appearance-none pr-9`}>
                      <option value="">Select a witness</option>
                      {persons.map(p => <option key={p._id} value={p._id}>{p.name}{p.phone1 ? ` (${p.phone1})` : ""}</option>)}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Select Car</label>
                  <div className="relative">
                    <select value={selectedCar?._id || ""} onChange={(e) => setSelectedCar(purchases.find(p => p._id === e.target.value) || null)} className={`${inputClass} appearance-none pr-9`}>
                      <option value="">Select a car</option>
                      {purchases.map(p => <option key={p._id} value={p._id}>{p.company} {p.carModel} ({p.registration}) - {p.serialNo}</option>)}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                    </div>
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <label className={labelClass}>Amount</label>
                  <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} min="0" step="0.01" className={inputClass} placeholder="Enter amount" />
                </div>
              </div>
            </Section>

            <Section title="Installment Details">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Received Amount</label>
                  <input type="number" value={receivedAmount} onChange={(e) => setReceivedAmount(e.target.value)} className={inputClass} placeholder="0" />
                </div>
                <div>
                  <label className={labelClass}>Remaining Amount</label>
                  <div className={`w-full px-4 py-2.5 rounded-xl border-2 text-sm font-bold flex items-center ${
                    Math.max(0, totalAmount - Number(receivedAmount)) > 0
                      ? "bg-red-50 border-red-200 text-red-700"
                      : "bg-green-50 border-green-200 text-green-700"
                  }`}>
                    {Math.max(0, totalAmount - Number(receivedAmount)).toLocaleString()}
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Installment Months</label>
                  <input type="number" min={1} value={installmentMonths} onChange={(e) => handleInstallmentMonthsChange(Number(e.target.value))} className={inputClass} placeholder="0" />
                </div>
              </div>
              {installments.length > 0 && (
                <div className="mt-4 space-y-2">
                  {installments.map((inst, index) => (
                    <div key={index} className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Month {index + 1} Amount</label>
                        <input type="number" placeholder={`Amount - Month ${index + 1}`} value={inst.amount} onChange={(e) => { const c = [...installments]; c[index].amount = e.target.value; setInstallments(c); }} className={inputClass} />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Month {index + 1} Date</label>
                        <input type="date" value={inst.date} onChange={(e) => { const c = [...installments]; c[index].date = e.target.value; setInstallments(c); }} className={inputClass} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section title="Additional Info">
              <div className="space-y-4">
                <div>
                  <label className={labelClass}>Note</label>
                  <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={`${inputClass} resize-none`} placeholder="Enter note" />
                </div>
                <div>
                  <label className={labelClass}>Images</label>
                  <InlineImageUpload images={tradeImages} setImages={setTradeImages} />
                </div>
              </div>
            </Section>

            {/* Trade bottom buttons */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-2">
              <button type="button" onClick={handleCancel} className="px-4 py-3 sm:py-3.5 border-2 border-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-50 transition-all text-sm sm:text-base">
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaleCar}
                disabled={createSaleMutation.isPending}
                className="px-4 py-3 sm:py-3.5 bg-gradient-to-r from-blue-600 to-sky-600 text-white font-bold rounded-2xl hover:from-blue-700 hover:to-sky-700 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 text-sm sm:text-base shadow-lg"
              >
                {createSaleMutation.isPending ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Creating...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Sale Car
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* ── Modals ── */}
        {showBuyerDetails && selectedBuyer && buyerDetailsData?.data && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowBuyerDetails(false)} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-sky-600 px-6 py-4">
                <h3 className="text-lg font-bold text-white">Buyer Details</h3>
              </div>
              <div className="p-6 space-y-2 text-sm">
                {[["Name", buyerDetailsData.data.name], ["Father Name", buyerDetailsData.data.fatherName], ["CNIC", buyerDetailsData.data.cnic], ["Phone 1", buyerDetailsData.data.phone1], ["Phone 2", buyerDetailsData.data.phone2], ["Address", buyerDetailsData.data.address]].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="font-semibold text-gray-600 w-28 flex-shrink-0">{k}:</span>
                    <span className="text-gray-800">{v || "N/A"}</span>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <button type="button" onClick={() => setShowBuyerDetails(false)} className="w-full py-2.5 border-2 border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">Close</button>
              </div>
            </div>
          </div>
        )}

        {showWitnessDetails && selectedWitness && witnessDetailsData?.data && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowWitnessDetails(false)} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-sky-600 px-6 py-4">
                <h3 className="text-lg font-bold text-white">Witness Details</h3>
              </div>
              <div className="p-6 space-y-2 text-sm">
                {[["Name", witnessDetailsData.data.name], ["Father Name", witnessDetailsData.data.fatherName], ["CNIC", witnessDetailsData.data.cnic], ["Phone 1", witnessDetailsData.data.phone1], ["Phone 2", witnessDetailsData.data.phone2], ["Address", witnessDetailsData.data.address]].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="font-semibold text-gray-600 w-28 flex-shrink-0">{k}:</span>
                    <span className="text-gray-800">{v || "N/A"}</span>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <button type="button" onClick={() => setShowWitnessDetails(false)} className="w-full py-2.5 border-2 border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">Close</button>
              </div>
            </div>
          </div>
        )}

        {showCarDetails && selectedCar && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowCarDetails(false)} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-sky-600 px-6 py-4">
                <h3 className="text-lg font-bold text-white">Car Details</h3>
              </div>
              <div className="p-6 space-y-2 text-sm">
                {[["Serial No", selectedCar.serialNo], ["Company", selectedCar.company], ["Model", selectedCar.carModel], ["Registration", selectedCar.registration], ["Engine Number", selectedCar.engineNumber], ["Chasis Number", selectedCar.chasisNumber], ["Color", selectedCar.color], ["Purchase Amount", selectedCar.purchaseAmount?.toLocaleString()]].map(([k, v]) => (
                  <div key={k} className="flex gap-2">
                    <span className="font-semibold text-gray-600 w-32 flex-shrink-0">{k}:</span>
                    <span className="text-gray-800">{v || "N/A"}</span>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <button type="button" onClick={() => setShowCarDetails(false)} className="w-full py-2.5 border-2 border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 transition-colors">Close</button>
              </div>
            </div>
          </div>
        )}

        {addPersonPopup && (
          <div className="fixed overflow-auto inset-0 bg-black/60 flex items-center justify-center z-50">
            <EntityManagement mode="popup" isOpen={addPersonPopup} onClose={() => setAddPersonPopup(false)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default SaleForm;