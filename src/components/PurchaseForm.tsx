import React, { useMemo, useState } from "react";
import { Formik, Form, Field } from "formik";
import { useCreatePurchase } from "../hooks/purchase";
import { toastError, toastSuccess } from "../utils/toast";
import {
  useCompanies,
  useCreateCompany,
  useCreateModel,
  useModels,
} from "../hooks/company";
import { usePersons } from "../hooks/person";
import DynamicFieldsManager, { type DynamicField } from "../pages/models/dynamicFieldsModal";

// ─── Types ────────────────────────────────────────────────────────────────────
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

// ─── Initial Values ───────────────────────────────────────────────────────────
const initialValues: any = {
  userId: "",
  vehicleStatus: "new",
  FilerNumber: "",
  pboNumber: "",
  companyId: "",
  company: "",
  carModel: "",
  engineNumber: "",
  chasisNumber: "",
  registration: "",
  horsePower: "",
  color: "",
  dynamicFields: [] as DynamicField[],
  saleInvoice: "",
  saleCertificate: "",
  cnic: "",
  regLetter: "",
  dealerLetter: "",
  transferLetter: "",
  invoiceStatusPerson: { id: "", name: "" },
  documentLocation: "",
  investorPerson: { id: "", name: "" },
  exciseRegion: "",
  exciseAgentName: "",
  purchaseFrom: { id: "", name: "" },
  witness1: { id: "", name: "" },
  witness2: { id: "", name: "" },
  paymentMethod: "",
  totalAmount: "",
  paymentType: "",
  fullPaymentEntries: [] as PaymentEntry[],
  creditPaidAmount: "",
  creditEntries: [] as PaymentEntry[],
  note: "",
  usedCarPictures: [],
};

// ─── Section ──────────────────────────────────────────────────────────────────
const Section: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({
  title, children, className = "",
}) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden ${className}`}>
    <div className="bg-gradient-to-r from-slate-50 to-gray-50 px-6 py-4 border-b border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
        <div className="w-1 h-6 bg-blue-500 rounded-full"></div>
        {title}
      </h3>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

// ─── SubSection ───────────────────────────────────────────────────────────────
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

// ─── InputField ───────────────────────────────────────────────────────────────
const InputField: React.FC<{ name: string; label: string; type?: string; placeholder?: string }> = ({
  name, label, type = "text", placeholder,
}) => (
  <div className="group">
    <label className="block text-sm font-semibold text-gray-700 mb-2 group-focus-within:text-blue-600 transition-colors">
      {label}
    </label>
    <Field
      name={name}
      type={type}
      placeholder={placeholder}
      className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200"
    />
  </div>
);

// ─── Inline Image Upload Button (like Add Custom Field) ───────────────────────
const InlineImageUpload: React.FC<{
  dynamicFields: DynamicField[];
  setFieldValue: (field: string, value: any) => void;
}> = ({ dynamicFields, setFieldValue }) => {
  const imageFields = dynamicFields.filter((f: any) => f.type === "image");

  return (
    <div className="flex flex-wrap items-center gap-3 mt-2">
      {/* Thumbnails */}
      {imageFields.map((field: any, index: number) => {
        const globalIndex = dynamicFields.indexOf(field);
        return (
          <div key={index} className="relative w-16 h-16 rounded-xl overflow-hidden border-2 border-gray-200 shadow-sm group">
            {field.value && (
              <img
                src={typeof field.value === "string" ? field.value : URL.createObjectURL(field.value)}
                alt="preview"
                className="w-full h-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => {
                const updatedFields = [...dynamicFields];
                updatedFields.splice(globalIndex, 1);
                setFieldValue("dynamicFields", updatedFields);
              }}
              className="absolute inset-0 w-full h-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-lg font-bold"
            >
              ×
            </button>
          </div>
        );
      })}

      {/* Add Image Button */}
      <label className="relative cursor-pointer">
        <input
          type="file"
          accept="image/*"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setFieldValue("dynamicFields", [
                ...dynamicFields,
                { label: "Picture", value: file, type: "image" },
              ]);
            }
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
};

// ─── Payment Entry Table ──────────────────────────────────────────────────────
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
                          if (e.target.value !== "bank") {
                            onUpdate(index, "bankName", "");
                          }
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

// ─── Company Form ─────────────────────────────────────────────────────────────
interface CompanyFormProps {
  creating?: boolean;
  onCancel: () => void;
  onSubmit: (payload: { name: string; description?: string }) => Promise<{ id: string; name: string }>;
  onCreated: (company: { id: string; name: string }) => void;
}
const CompanyForm: React.FC<CompanyFormProps> = ({ creating, onCancel, onSubmit, onCreated }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault();
      if (!name.trim()) { setError("Company name is required."); return; }
      setError(null);
      try {
        const data = await onSubmit({ name: name.trim(), description: description.trim() || undefined });
        onCreated(data);
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || "Failed to create");
      }
    }}>
      <div>
        <label className="block text-sm font-medium mb-1">Company Name *</label>
        <input className="w-full p-2 border rounded" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea className="w-full p-2 border rounded" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="px-4 py-2 border rounded" onClick={onCancel} disabled={creating}>Cancel</button>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50" disabled={creating}>
          {creating ? "Creating..." : "Create"}
        </button>
      </div>
    </form>
  );
};

// ─── Model Form ───────────────────────────────────────────────────────────────
interface ModelFormProps {
  userId: string;
  companyId?: string;
  creating?: boolean;
  onCancel: () => void;
  onSubmit: (payload: { name: string; description?: string; userId: string; companyId: string }) => Promise<string>;
  onCreated: (modelName: string) => void;
}
const ModelForm: React.FC<ModelFormProps> = ({ userId, companyId, creating, onCancel, onSubmit, onCreated }) => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault();
      if (!companyId || !userId || !name.trim()) { setError("All fields required."); return; }
      setError(null);
      try {
        const createdName = await onSubmit({ name: name.trim(), description: description.trim() || undefined, userId, companyId });
        onCreated(createdName);
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || "Failed to create");
      }
    }}>
      <div>
        <label className="block text-sm font-medium mb-1">Model Name *</label>
        <input className="w-full p-2 border rounded" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Description</label>
        <textarea className="w-full p-2 border rounded" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      {error && <div className="text-red-600 text-sm">{error}</div>}
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" className="px-4 py-2 border rounded" onClick={onCancel} disabled={creating}>Cancel</button>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50" disabled={creating || !companyId}>
          {creating ? "Creating..." : "Create"}
        </button>
      </div>
    </form>
  );
};

// ─── PersonSelect Component ───────────────────────────────────────────────────
const PersonSelect: React.FC<{
  value: { id: string; name: string };
  onChange: (person: { id: string; name: string }) => void;
  placeholder: string;
  label: string;
  persons: any[];
  loading: boolean;
}> = ({ value, onChange, placeholder, label, persons, loading }) => {
  const cls = "w-full px-4 py-1 bg-gray-50 border-2 border-gray-200 rounded-xl appearance-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200 cursor-pointer";

  const normalised = persons.map((p: any, i: number) => ({
    pid: String(p._id ?? p.id ?? i),
    pname: p.name ?? p.fullName ?? "N/A",
    pphone: p.phone1 ?? p.phone ?? "",
  }));

  const selectedId = value?.id ?? "";

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">{label}</label>
      <div className="relative">
        <select
          value={selectedId}
          onChange={(e) => {
            const val = e.target.value;
            if (!val) { onChange({ id: "", name: "" }); return; }
            const found = normalised.find((p) => p.pid === val);
            onChange(found ? { id: found.pid, name: found.pname } : { id: "", name: "" });
          }}
          className={cls}
          disabled={loading}
        >
          <option value="">
            {loading ? "Loading..." : normalised.length === 0 ? "No persons found" : placeholder}
          </option>
          {normalised.map((p) => (
            <option key={p.pid} value={p.pid}>
              {p.pname}{p.pphone ? ` (${p.pphone})` : ""}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
      {!loading && normalised.length > 0 && (
        <p className="text-xs text-gray-400 mt-1">{normalised.length} persons loaded</p>
      )}
    </div>
  );
};

// ─── Chevron icon helper ───────────────────────────────────────────────────────
const ChevronDown = () => (
  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  </div>
);

const selectCls = "w-full px-4 py-1 bg-gray-50 border-2 border-gray-200 rounded-xl appearance-none focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200 cursor-pointer";
const inputCls = "w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200";

// ══════════════════════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ══════════════════════════════════════════════════════════════════════════════
const PurchaseForm: React.FC = () => {
  const createPurchaseMutation = useCreatePurchase();
  const [showCompanyModal, setShowCompanyModal] = useState(false);
  const [showModelModal, setShowModelModal] = useState(false);

  const userId = useMemo(() => localStorage.getItem("userId") || "", []);

  const { data: companiesResp, isLoading: companiesLoading } = useCompanies({ userId, limit: 100 });
  const { data: personsData, isLoading: personsLoading } = usePersons({ limit: 1000, search: undefined });

  const createCompanyMutation = useCreateCompany();
  const createModelMutation = useCreateModel();

  const persons: any[] = useMemo(() =>
    personsData?.data?.persons
    ?? personsData?.data
    ?? personsData?.persons
    ?? (Array.isArray(personsData) ? personsData : []),
    [personsData]
  );

  const companies = useMemo(() =>
    companiesResp?.data?.companies ?? [],
    [companiesResp]
  );

  const handleSubmit = async (values: any) => {
    try {
      await createPurchaseMutation.mutateAsync({ ...values, userId });
      toastSuccess("Purchase created successfully!");
    } catch (error) {
      const err: any = error;
      toastError(
        err?.response?.data?.data?.errors?.[0]?.message
        ?? err?.response?.data?.message
        ?? err?.message
        ?? "Error creating purchase."
      );
    }
  };

  const makeEntryHandlers = (
    entries: PaymentEntry[],
    fieldName: string,
    setFieldValue: (f: string, v: any) => void
  ) => ({
    add: () => setFieldValue(fieldName, [
      ...entries,
      { date: new Date().toISOString().split("T")[0], amount: "", method: "" as const, bankName: "", note: "" },
    ]),
    update: (index: number, field: keyof PaymentEntry, value: string) => {
      const copy = [...entries];
      copy[index] = { ...copy[index], [field]: value };
      setFieldValue(fieldName, copy);
    },
    remove: (index: number) => setFieldValue(fieldName, entries.filter((_, i) => i !== index)),
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-slate-100 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <Formik initialValues={initialValues} onSubmit={handleSubmit}>
          {({ values, setFieldValue }) => {

            const fullHandlers = makeEntryHandlers(values.fullPaymentEntries, "fullPaymentEntries", setFieldValue);
            const creditHandlers = makeEntryHandlers(values.creditEntries, "creditEntries", setFieldValue);
            const totalAmount = Number(values.totalAmount) || 0;
            const creditPaid = Number(values.creditPaidAmount) || 0;

            return (
              <Form className="space-y-6">

                {/* ── Vehicle Status ─────────────────────────────────────── */}
                <Section title="Vehicle Status">
                  <div className="flex flex-wrap gap-4">
                    {[
                      { value: "new", label: "New Vehicle", icon: "✨" },
                      { value: "used", label: "Used Vehicle", icon: "🚗" },
                      { value: "booking", label: "Booking", icon: "📋" },
                    ].map((option) => (
                      <label key={option.value} className="flex-1 min-w-[120px] sm:min-w-[140px] cursor-pointer relative">
                        <input
                          type="radio"
                          name="vehicleStatus"
                          value={option.value}
                          checked={values.vehicleStatus === option.value}
                          onChange={() => setFieldValue("vehicleStatus", option.value)}
                          className="sr-only peer"
                        />
                        <div className="p-3 sm:p-4 rounded-xl border-2 border-gray-200 bg-white text-center transition-all duration-200 peer-checked:border-blue-500 peer-checked:bg-blue-50 peer-checked:shadow-md hover:border-blue-300">
                          <div className="text-xl sm:text-2xl mb-1">{option.icon}</div>
                          <div className="font-semibold text-gray-700">{option.label}</div>
                        </div>
                        <div className="absolute top-2 right-2 w-5 h-5 bg-blue-500 rounded-full items-center justify-center hidden peer-checked:flex">
                          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      </label>
                    ))}
                  </div>
                </Section>

                {/* ── Basic Information ──────────────────────────────────── */}
                {/* ORDER: File Number, PBO Number, Registration, Company, Model, Color, Chassis Number, Engine Number, Horse Power */}
                <Section title="Basic Information">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                    {/* 1. File Number (was Serial No) */}
                    <InputField name="FilerNumber" label="File Number" placeholder="Enter Filer number" />

                    {/* 2. PBO Number (new) */}
                    <InputField name="pboNumber" label="PBO Number" placeholder="Enter PBO number" />

                    {/* 3. Registration */}
                    <InputField name="registration" label="Registration" placeholder="Enter registration" />

                    {/* 4. Company Dropdown */}
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">Company</label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <select
                            className={selectCls}
                            value={values.companyId}
                            onChange={(e) => {
                              const id = e.target.value;
                              const selected = companies.find((c: any) => c._id === id);
                              setFieldValue("companyId", id);
                              setFieldValue("company", selected?.name ?? "");
                              setFieldValue("carModel", "");
                            }}
                          >
                            <option value="">
                              {companiesLoading ? "Loading..." : companies.length === 0 ? "No companies" : "Select company"}
                            </option>
                            {companies.map((c: any) => (
                              <option key={c._id} value={c._id}>{c.name}</option>
                            ))}
                          </select>
                          <ChevronDown />
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowCompanyModal(true)}
                          className="px-4 py-3 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors font-medium whitespace-nowrap"
                        >
                          + New
                        </button>
                      </div>
                    </div>

                    {/* 5. Model Dropdown */}
                    <ModelsDropdown
                      companyId={values.companyId}
                      userId={userId}
                      value={values.carModel}
                      onChange={(v) => setFieldValue("carModel", v)}
                      onAddNew={() => setShowModelModal(true)}
                    />

                    {/* 6. Color */}
                    <InputField name="color" label="Color" placeholder="Enter color" />

                    {/* 7. Chassis Number */}
                    <InputField name="chasisNumber" label="Chassis Number" placeholder="Enter chassis number" />

                    {/* 8. Engine Number */}
                    <InputField name="engineNumber" label="Engine Number" placeholder="Enter engine number" />

                    {/* 9. Horse Power */}
                    <InputField name="horsePower" label="Horse Power" placeholder="Enter horse power" />

                  </div>

                  {/* Add Custom Field + Add Image inline */}
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <DynamicFieldsManager
                      sectionKey="basic-information"
                      fields={values.dynamicFields}
                      onChange={(f) => setFieldValue("dynamicFields", f)}
                      buttonText="+ Add Custom Field"
                    />
                    <InlineImageUpload
                      dynamicFields={values.dynamicFields}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                </Section>

                {/* ── Car Papers Verification ────────────────────────────── */}
                <Section title="Car Papers Verification">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <InputField name="saleInvoice" label="Sale Invoice" placeholder="Enter sale invoice details" />
                    <InputField name="saleCertificate" label="Sale Certificate" placeholder="Enter sale certificate details" />
                    <InputField name="cnic" label="CNIC" placeholder="Enter CNIC number" />
                    <InputField name="regLetter" label="Registration Letter" placeholder="Enter registration letter details" />
                    <InputField name="dealerLetter" label="Dealer Letter" placeholder="Enter dealer letter details" />
                    <InputField name="transferLetter" label="Transfer Letter" placeholder="Enter transfer letter details" />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <DynamicFieldsManager
                      sectionKey="car-papers-verification"
                      fields={values.dynamicFields}
                      onChange={(f) => setFieldValue("dynamicFields", f)}
                      buttonText="+ Add Custom Field"
                    />
                    <InlineImageUpload
                      dynamicFields={values.dynamicFields}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                </Section>

                {/* ── Used Car Checklist ─────────────────────────────────── */}
                {values.vehicleStatus === "used" && (
                  <Section title="Used Car Paper Verification Checklist">
                    <div className="overflow-x-auto">
                      <table className="min-w-full border border-gray-200 rounded-xl overflow-hidden text-xs sm:text-sm">
                        <thead className="bg-gray-100">
                          <tr>
                            <th className="p-2 sm:p-3 text-left font-semibold">#</th>
                            <th className="p-2 sm:p-3 text-left font-semibold">Item</th>
                            <th className="p-2 sm:p-3 text-left font-semibold">Details/Notes</th>
                            <th className="p-2 sm:p-3 text-left font-semibold">Verified</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {[
                            "15 Report (Stolen/Verification Report)", "E-Challan Status",
                            "Token Tax / Lifetime Tax", "Registration Book / Smart Card",
                            "Transfer / Biometric Availability", "Number Plate",
                            "Chassis & Engine No.", "ODO Meter Reading",
                            "Customer Declaration Form (Bank Lease or Cash)",
                            "2nd Remote/Key (non)", "Warranty Book", "Spare Tyre",
                          ].map((item, index) => (
                            <tr key={index} className="hover:bg-gray-50 transition">
                              <td className="p-2 sm:p-3">{index + 1}</td>
                              <td className="p-2 sm:p-3 whitespace-nowrap">{item}</td>
                              <td className="p-2 sm:p-3">
                                <input type="text" className="w-full px-2 py-1 sm:px-3 sm:py-2 border rounded-lg text-xs sm:text-sm focus:ring-2 focus:ring-blue-200 outline-none" placeholder="Enter details" />
                              </td>
                              <td className="p-2 sm:p-3">
                                {index === 6
                                  ? <input type="text" className="w-full px-2 py-1 sm:px-3 sm:py-2 border rounded-lg text-xs sm:text-sm" placeholder="Chassis No" />
                                  : index === 7
                                    ? <input type="number" className="w-full px-2 py-1 sm:px-3 sm:py-2 border rounded-lg text-xs sm:text-sm" placeholder="ODO (KM)" />
                                    : (
                                      <select className="w-full px-2 py-1 sm:px-3 sm:py-2 border rounded-lg text-xs sm:text-sm">
                                        <option value="">Select</option>
                                        <option value="yes">✓</option>
                                        <option value="no">✗</option>
                                      </select>
                                    )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 mt-4">
                      <DynamicFieldsManager
                        sectionKey="used-car-verification"
                        fields={values.dynamicFields}
                        onChange={(f) => setFieldValue("dynamicFields", f)}
                        buttonText="+ Add Custom Field"
                      />
                      <InlineImageUpload
                        dynamicFields={values.dynamicFields}
                        setFieldValue={setFieldValue}
                      />
                    </div>
                  </Section>
                )}

                {/* ── Documents ─────────────────────────────────────────── */}
                <Section title="Documents">
                  <div className="space-y-6">
                    <PersonSelect
                      value={values.invoiceStatusPerson}
                      onChange={(p) => setFieldValue("invoiceStatusPerson", p)}
                      placeholder="Select person"
                      label="Invoice Status (Received By)"
                      persons={persons}
                      loading={personsLoading}
                    />

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Where Documents Located</label>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { val: "locker", label: "🔒 Locker" },
                          { val: "home", label: "🏠 Home" },
                          { val: "excise", label: "🏛️ Excise" },
                          { val: "investor", label: "💼 Investor" },
                        ].map(({ val, label }) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => {
                              setFieldValue("documentLocation", values.documentLocation === val ? "" : val);
                            }}
                            className={`p-2 sm:p-3 rounded-xl border-2 text-center transition-all duration-200 ${values.documentLocation === val
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 bg-white hover:border-gray-300"
                              }`}
                          >
                            <span className={`text-sm sm:text-base font-medium ${values.documentLocation === val ? "text-blue-700" : "text-gray-700"}`}>
                              {label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {values.documentLocation === "investor" && (
                      <div className="mt-4 p-4 rounded-xl border-2 border-orange-200 bg-orange-50">
                        <PersonSelect
                          value={values.investorPerson}
                          onChange={(p) => setFieldValue("investorPerson", p)}
                          placeholder="Select investor"
                          label="Select Investor"
                          persons={persons}
                          loading={personsLoading}
                        />
                      </div>
                    )}

                    {values.documentLocation === "excise" && (
                      <div className="mt-4 p-4 rounded-xl border-2 border-purple-200 bg-purple-50 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Region</label>
                          <div className="relative">
                            <select
                              value={values.exciseRegion}
                              onChange={(e) => setFieldValue("exciseRegion", e.target.value)}
                              className={selectCls}
                            >
                              <option value="">Select region</option>
                              <option value="islamabad">Islamabad</option>
                              <option value="punjab">Punjab</option>
                              <option value="sindh">Sindh</option>
                            </select>
                            <ChevronDown />
                          </div>
                        </div>
                        <InputField name="exciseAgentName" label="Agent Name" placeholder="Enter agent name" />
                      </div>
                    )}
                  </div>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <DynamicFieldsManager
                      sectionKey="documents"
                      fields={values.dynamicFields}
                      onChange={(f) => setFieldValue("dynamicFields", f)}
                      buttonText="+ Add Custom Field"
                    />
                    <InlineImageUpload
                      dynamicFields={values.dynamicFields}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                </Section>

                {/* ── Purchase Details ───────────────────────────────────── */}
                <Section title="Purchase Details">
                  <div className="space-y-6">

                    <SubSection title="Purchase Form" icon="📋">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Person Name</label>
                          <input
                            type="text"
                            value={values.purchaseFrom.name}
                            onChange={(e) => setFieldValue("purchaseFrom", { id: "", name: e.target.value })}
                            placeholder="Enter person name"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Witness 1</label>
                          <input
                            type="text"
                            value={values.witness1.name}
                            onChange={(e) => setFieldValue("witness1", { id: "", name: e.target.value })}
                            placeholder="Enter witness 1 name"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Witness 2</label>
                          <input
                            type="text"
                            value={values.witness2.name}
                            onChange={(e) => setFieldValue("witness2", { id: "", name: e.target.value })}
                            placeholder="Enter witness 2 name"
                            className={inputCls}
                          />
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <DynamicFieldsManager
                          sectionKey="purchase-form"
                          fields={values.dynamicFields}
                          onChange={(f) => setFieldValue("dynamicFields", f)}
                          buttonText="+ Add Custom Field"
                        />
                        <InlineImageUpload
                          dynamicFields={values.dynamicFields}
                          setFieldValue={setFieldValue}
                        />
                      </div>
                    </SubSection>

                    <SubSection title="Purchase Payment" icon="💰">
                      <div className="space-y-5">

                        {/* Total Amount — standalone, no method buttons here */}
                        <div className="max-w-xs">
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Total Amount</label>
                          <input
                            type="number"
                            value={values.totalAmount}
                            onChange={(e) => setFieldValue("totalAmount", e.target.value)}
                            placeholder="Enter total amount"
                            className={inputCls}
                            min="0"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">Payment Type</label>
                          <div className="flex gap-3">
                            {[
                              { val: "full", label: "✅ Full Payment" },
                              { val: "credit", label: "🔄 Credit" },
                            ].map(({ val, label }) => (
                              <button
                                key={val}
                                type="button"
                                onClick={() => setFieldValue("paymentType", values.paymentType === val ? "" : val)}
                                className={`flex-1 py-3 rounded-xl border-2 font-semibold text-sm transition-all ${values.paymentType === val
                                  ? "border-blue-500 bg-blue-50 text-blue-700"
                                  : "border-gray-200 bg-white text-gray-600 hover:border-blue-300"
                                  }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {values.paymentType === "full" && (
                          <div className="p-4 bg-green-50 border-2 border-green-200 rounded-xl space-y-4">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-base">✅</span>
                              <span className="text-sm font-bold text-green-800">Full Payment Entries</span>
                              <span className="text-xs text-green-600 ml-auto">
                                Remaining: <strong>
                                  {(totalAmount - values.fullPaymentEntries.reduce((s: number, e: PaymentEntry) => s + (Number(e.amount) || 0), 0)).toLocaleString()}
                                </strong>
                              </span>
                            </div>
                            <PaymentEntryTable
                              entries={values.fullPaymentEntries}
                              onAdd={fullHandlers.add}
                              onUpdate={fullHandlers.update}
                              onRemove={fullHandlers.remove}
                              totalAmount={totalAmount}
                            />
                          </div>
                        )}

                        {values.paymentType === "credit" && (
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
                                  value={values.totalAmount}
                                  onChange={(e) => setFieldValue("totalAmount", e.target.value)}
                                  placeholder="e.g. 5000000"
                                  className="w-full h-10 px-3 bg-white border-2 border-orange-200 rounded-xl text-sm focus:border-blue-500 outline-none transition-all"
                                  min="0"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Amount Paid So Far</label>
                                <input
                                  type="number"
                                  value={values.creditPaidAmount}
                                  onChange={(e) => setFieldValue("creditPaidAmount", e.target.value)}
                                  placeholder="e.g. 1200000"
                                  className="w-full h-10 px-3 bg-white border-2 border-orange-200 rounded-xl text-sm focus:border-blue-500 outline-none transition-all"
                                  min="0"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1.5">Remaining</label>
                                <div className={`h-10 px-3 rounded-xl border-2 flex items-center text-sm font-bold ${totalAmount - creditPaid > 0 ? "bg-red-50 border-red-200 text-red-700" : "bg-green-50 border-green-200 text-green-700"}`}>
                                  {Math.max(0, totalAmount - creditPaid).toLocaleString()}
                                </div>
                              </div>
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-orange-700 mb-2">
                                Payment History — Add each installment/payment as it is received:
                              </p>
                              <PaymentEntryTable
                                entries={values.creditEntries}
                                onAdd={creditHandlers.add}
                                onUpdate={creditHandlers.update}
                                onRemove={creditHandlers.remove}
                                totalAmount={totalAmount}
                              />
                            </div>
                          </div>
                        )}

                      </div>
                    </SubSection>
                  </div>
                </Section>

                {/* ── Additional Notes ───────────────────────────────────── */}
                <Section title="Additional Notes">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Note</label>
                    <Field
                      name="note"
                      as="textarea"
                      rows={4}
                      placeholder="Enter any additional notes here..."
                      className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-200 resize-none"
                    />
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <DynamicFieldsManager
                      sectionKey="additional-notes"
                      fields={values.dynamicFields}
                      onChange={(f) => setFieldValue("dynamicFields", f)}
                      buttonText="+ Add Custom Field"
                    />
                    <InlineImageUpload
                      dynamicFields={values.dynamicFields}
                      setFieldValue={setFieldValue}
                    />
                  </div>
                </Section>

                {/* ── Submit ─────────────────────────────────────────────── */}
                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={createPurchaseMutation.isPending}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-sky-600 text-white font-bold text-lg rounded-2xl shadow-lg hover:from-blue-700 hover:to-sky-700 transform hover:scale-[1.02] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                  >
                    {createPurchaseMutation.isPending ? (
                      <>
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Creating...
                      </>
                    ) : (
                      <>
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Create Purchase
                      </>
                    )}
                  </button>
                </div>
              </Form>
            );
          }}
        </Formik>

        {/* ── Company Modal ─────────────────────────────────────────────── */}
        {showCompanyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowCompanyModal(false)} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-sky-600 px-6 py-4">
                <h3 className="text-xl font-bold text-white">Create Company</h3>
              </div>
              <div className="p-6">
                <CompanyForm
                  onCancel={() => setShowCompanyModal(false)}
                  creating={createCompanyMutation.isPending}
                  onCreated={(company) => {
                    setShowCompanyModal(false);
                    window.dispatchEvent(new CustomEvent("company-created", { detail: company }));
                  }}
                  onSubmit={async (payload) => {
                    const res = await createCompanyMutation.mutateAsync(payload);
                    if (res.success && res.data) {
                      toastSuccess(res.message || "Company created");
                      return { id: res.data._id, name: res.data.name };
                    }
                    throw new Error(res.message || "Failed to create");
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* ── Model Modal ───────────────────────────────────────────────── */}
        {showModelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModelModal(false)} />
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-sky-600 px-6 py-4">
                <h3 className="text-xl font-bold text-white">Create Model</h3>
              </div>
              <div className="p-6">
                <ModelForm
                  onCancel={() => setShowModelModal(false)}
                  creating={createModelMutation.isPending}
                  onCreated={(modelName) => {
                    setShowModelModal(false);
                    window.dispatchEvent(new CustomEvent("model-created", { detail: { name: modelName } }));
                  }}
                  onSubmit={async (payload) => {
                    const res = await createModelMutation.mutateAsync(payload);
                    if (res.success && res.data) {
                      toastSuccess(res.message || "Model created");
                      return res.data.name;
                    }
                    throw new Error(res.message || "Failed to create");
                  }}
                  userId={userId}
                  companyId={undefined}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── ModelsDropdown ──────────────────────────────────────────────────────────
const ModelsDropdown: React.FC<{
  companyId: string;
  userId: string;
  value: string;
  onChange: (v: string) => void;
  onAddNew: () => void;
}> = ({ companyId, userId, value, onChange, onAddNew }) => {
  const { data: modelsResp, isLoading: modelsLoading } = useModels({
    userId,
    companyId: companyId || undefined,
    limit: 100,
  });

  const models = modelsResp?.data?.models ?? [];

  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">Model</label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <select
            className={`${selectCls} disabled:opacity-50 disabled:cursor-not-allowed`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={!companyId || modelsLoading}
          >
            <option value="">
              {!companyId
                ? "Select company first"
                : modelsLoading
                  ? "Loading..."
                  : models.length === 0
                    ? "No models found"
                    : "Select model"}
            </option>
            {models.map((m: any) => (
              <option key={m.id ?? m._id} value={m.name}>{m.name}</option>
            ))}
          </select>
          <ChevronDown />
        </div>
        <button
          type="button"
          onClick={onAddNew}
          disabled={!companyId}
          className="px-4 py-3 bg-blue-100 text-blue-700 rounded-xl hover:bg-blue-200 transition-colors font-medium whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
        >
          + New
        </button>
      </div>
    </div>
  );
};

export default PurchaseForm;