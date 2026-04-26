import React, { useEffect, useState } from "react";
import { useSales, useUpdateSale } from "../hooks/sale";
import LoadingSpinner from "./LoadingSpinner";

import { usePersons } from "../hooks/person";
import { usePurchases } from "../hooks/purchase";
import { toastSuccess, toastError } from "../utils/toast";
import type { IPerson } from "../types/person";
import type { IPurchase } from "../types/purchase";
import { deleteSaleService } from "../services/sale";
import type { TSaleListParams } from "../types/sale";
import DeleteModal from "../pages/models/confirmationModal";
import { useQueryClient } from "@tanstack/react-query";


interface EditSaleModalProps {
  sale: any;
  onClose: () => void;
}

export const EditSaleModal: React.FC<EditSaleModalProps> = ({
  sale,
  onClose,
}) => {
  const updateSaleMutation = useUpdateSale();

  // ------------------ STATES ------------------

  const [date, setDate] = useState("");
  const [selectedBuyer, setSelectedBuyer] = useState<IPerson | null>(null);
  const [selectedWitness, setSelectedWitness] = useState<IPerson | null>(null);
  const [selectedCar, setSelectedCar] = useState<IPurchase | null>(null);

  const [extraKeys, setExtraKeys] = useState(false);
  const [documents, setDocuments] = useState(false);
  const [numberPlates, setNumberPlates] = useState(false);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const [paymentType, setPaymentType] = useState<
    "full" | "credit" | "installment"
  >("full");

  const [receivedAmount, setReceivedAmount] = useState("");
  const [remainingAmount, setRemainingAmount] = useState("");
  const [creditDate, setCreditDate] = useState("");

  const [installmentMonths, setInstallmentMonths] = useState(0);
  const [installments, setInstallments] = useState<
    { amount: string; date: string; status: string }[]
  >([]);

  // ------------------ FETCH DATA ------------------

  const { data: personsData } = usePersons({ limit: 1000 });
  const { data: purchasesData } = usePurchases({ limit: 1000, isSold:true });

  const persons = personsData?.data?.persons || [];
  const purchases = purchasesData?.data?.purchases || [];

  // ------------------ PREFILL ------------------

  useEffect(() => {
    if (!sale) return;

    setDate(sale.date?.split("T")[0] || "");
    setAmount(String(sale.amount || ""));
    setNote(sale.note || "");
    setExtraKeys(sale.extraKeys || false);
    setDocuments(sale.documents || false);
    setNumberPlates(sale.numberPlates || false);

    // Buyer
    const buyer = persons.find((p: any) => p._id === sale.buyer?.id?._id);
    if (buyer) setSelectedBuyer(buyer);

    // Witness
    const witness = persons.find((p: any) => p._id === sale.witness?.id?._id);
    if (witness) setSelectedWitness(witness);

    // Car
    const car = purchases.find((p: any) => p._id === sale.car?.id?._id);
    if (car) setSelectedCar(car);

    // Payment
    const pd = sale.paymentDetails;
    if (pd) {
      setPaymentType(pd.type);
      setReceivedAmount(String(pd.receivedAmount || ""));
      setRemainingAmount(String(pd.remainingAmount || ""));
      setCreditDate(pd.nextPaymentDate ? pd.nextPaymentDate.split("T")[0] : "");

      if (pd.installments?.length) {
        setInstallmentMonths(pd.installments.length);
        setInstallments(
          pd.installments.map((i: any) => ({
            amount: String(i.amount),
            date: i.date.split("T")[0],
            status: i.status,
          })),
        );
      }
    }
  }, [sale, persons, purchases]);

  // ------------------ AUTO REMAINING ------------------

  useEffect(() => {
    if (!amount) return;

    const total = Number(amount);
    const received = Number(receivedAmount);

    if (received > total) {
      setRemainingAmount("0");
    } else {
      setRemainingAmount(String(total - received));
    }
  }, [receivedAmount, amount]);

  // ------------------ INSTALLMENT AUTO DIVIDE ------------------

  // useEffect(() => {
  //   if (
  //     paymentType !== "installment" ||
  //     installmentMonths <= 0 ||
  //     !remainingAmount
  //   )
  //     return;

  //   if (installments.length === installmentMonths) return;

  //   const perMonth = (
  //     Number(remainingAmount) / installmentMonths
  //   ).toFixed(2);

  //   const today = new Date();

  //   setInstallments(
  //     Array.from({ length: installmentMonths }, (_, i) => {
  //       const d = new Date(today);
  //       d.setMonth(today.getMonth() + i);

  //       return {
  //         amount: perMonth,
  //         date: d.toISOString().split("T")[0],
  //         status
  //       };
  //     })
  //   );
  // }, [installmentMonths, remainingAmount, paymentType]);

  // ------------------ BUILD PAYMENT ------------------

  const buildPaymentDetails = () => {
    if (paymentType === "full") {
      return {
        type: "full",
        receivedAmount: Number(amount),
        remainingAmount: 0,
      };
    }

    if (paymentType === "credit") {
      return {
        type: "credit",
        receivedAmount: Number(receivedAmount),
        remainingAmount: Number(remainingAmount),
        nextPaymentDate: creditDate,
      };
    }

    return {
      type: "installment",
      receivedAmount: Number(receivedAmount),
      remainingAmount: Number(remainingAmount),
      installments: installments.map((i) => ({
        amount: Number(i.amount),
        date: i.date,
        status: i.status,
      })),
    };
  };

  // ------------------ UPDATE ------------------

  const handleUpdateSale = async () => {
    if (!selectedBuyer || !selectedWitness || !selectedCar || !amount) {
      toastError("Please fill all required fields");
      return;
    }

    try {
      await updateSaleMutation.mutateAsync({
        id: sale._id,
        data: {
          paymentDetails: buildPaymentDetails(),
          date,
          buyer: {
            id: selectedBuyer._id,
            name: selectedBuyer.name || "",
          },
          witness: {
            id: selectedWitness._id,
            name: selectedWitness.name || "",
          },
          car: {
            id: selectedCar._id,
            serialNo: selectedCar.serialNo,
            company: selectedCar.company,
            model: selectedCar.carModel,
            registration: selectedCar.registration,
          },
          extraKeys,
          documents,
          numberPlates,
          amount: Number(amount),
          note,
        },
      });

      toastSuccess("Sale updated successfully");
      onClose();
    } catch (error: any) {
      toastError(error?.response?.data?.message || "Failed to update sale");
    }
  };

  // ------------------ UI ------------------

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose}></div>

      <div className="relative bg-white w-full max-w-3xl rounded-xl shadow-xl p-6 overflow-y-auto max-h-[90vh]">
        <h2 className="text-2xl font-bold mb-6">Edit Sale</h2>

        <div className="space-y-4">
          {/* Buyer */}
          <label htmlFor="">Select Buyer</label>
          <select
            value={selectedBuyer?._id || ""}
            onChange={(e) =>
              setSelectedBuyer(
                persons.find((p: any) => p._id === e.target.value) || null,
              )
            }
            className="w-full p-2 border rounded"
          >
            <option value="">Select Buyer</option>
            {persons.map((person: any) => (
              <option key={person._id} value={person._id}>
                {person.name}
              </option>
            ))}
          </select>

          {/* Witness */}
          <label htmlFor="">Select Witness</label>
          <select
            value={selectedWitness?._id || ""}
            onChange={(e) =>
              setSelectedWitness(
                persons.find((p: any) => p._id === e.target.value) || null,
              )
            }
            className="w-full p-2 border rounded"
          >
            <option value="">Select Witness</option>
            {persons.map((person: any) => (
              <option key={person._id} value={person._id}>
                {person.name}
              </option>
            ))}
          </select>

          {/* Car */}
          <label htmlFor="">Selected Car</label>
          <select
            disabled
            value={selectedCar?._id || ""}
            onChange={(e) =>
              setSelectedCar(
                purchases.find((p: any) => p._id === e.target.value) || null,
              )
            }
            className="w-full p-2 border rounded disabled:bg-gray-200"
          >
            <option value="">Select Car</option>
            {purchases.map((car: any) => (
              <option key={car._id} value={car._id}>
                {car.serialNo} - {car.company} {car.carModel}
              </option>
            ))}
          </select>

          {/* Payment Type */}
          <label htmlFor="">Selected Payment type</label>
          <select
            disabled
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value as any)}
            className="w-full p-2 border rounded disabled:bg-gray-200"
          >
            <option value="full">Full Payment</option>
            <option value="credit">Credit</option>
            <option value="installment">Installment</option>
          </select>

          {/* Date */}
          <label htmlFor="">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-2 border rounded"
          />

          {/* Amount */}
          <label htmlFor="">Total Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="Amount"
          />

          {/* Credit / Installment */}
          {(paymentType === "credit" || paymentType === "installment") && (
            <>
              <label htmlFor="">Recived Amount</label>
              <input
                type="number"
                value={receivedAmount}
                onChange={(e) => setReceivedAmount(e.target.value)}
                className="w-full p-2 border rounded"
                placeholder="Received Amount"
              />

              <label htmlFor="">Remaining Amount</label>
              <input
                type="number"
                value={remainingAmount}
                onChange={(e) => setRemainingAmount(e.target.value)}
                className="w-full p-2 border rounded"
                placeholder="Remaining Amount"
              />
            </>
          )}

          {paymentType === "credit" && (
            <div>
              <label htmlFor="">Select Next Credit Date</label>
              <input
                type="date"
                value={creditDate}
                onChange={(e) => setCreditDate(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
          )}

          {paymentType === "installment" && (
            <>
              <label htmlFor="">Add Installments Months</label>
              <input
                type="number"
                value={installmentMonths}
                onChange={(e) => setInstallmentMonths(Number(e.target.value))}
                className="w-full p-2 border rounded"
                placeholder="Installment Months"
              />

              {installments.map((inst, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    type="number"
                    value={inst.amount}
                    onChange={(e) => {
                      const copy = [...installments];
                      copy[index].amount = e.target.value;
                      setInstallments(copy);
                    }}
                    className="flex-1 p-2 border rounded"
                  />
                  <input
                    type="date"
                    value={inst.date}
                    onChange={(e) => {
                      const copy = [...installments];
                      copy[index].date = e.target.value;
                      setInstallments(copy);
                    }}
                    className="flex-1 p-2 border rounded"
                  />
                  <select
                    value={inst.status}
                    onChange={(e) => {
                      const copy = [...installments];
                      copy[index].status = e.target.value as "paid" | "unpaid";
                      setInstallments(copy);
                    }}
                    className="flex-1 p-2 border rounded"
                  >
                    <option value="paid">Paid</option>
                    <option value="unpaid">Unpaid</option>
                  </select>
                </div>
              ))}
            </>
          )}

          {/* Checkboxes */}
          <div className="flex gap-1 md:gap-4">
            <label>
              <input
                style={{ height: "auto" }}
                type="checkbox"
                checked={extraKeys}
                onChange={(e) => setExtraKeys(e.target.checked)}
              />{" "}
              Extra Keys
            </label>

            <label>
              <input
                style={{ height: "auto" }}
                type="checkbox"
                checked={documents}
                onChange={(e) => setDocuments(e.target.checked)}
              />{" "}
              Documents
            </label>

            <label>
              <input
                style={{ height: "auto" }}
                type="checkbox"
                checked={numberPlates}
                onChange={(e) => setNumberPlates(e.target.checked)}
              />{" "}
              Number Plates
            </label>
          </div>

          {/* Note */}
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full p-2 border rounded"
            placeholder="Note"
          />

          {/* Buttons */}
          <div className="flex gap-4 pt-4">
            <button onClick={onClose} className="flex-1 border rounded py-2">
              Cancel
            </button>

            <button
              onClick={handleUpdateSale}
              disabled={updateSaleMutation.isPending}
              className="flex-1 bg-blue-600 text-white rounded py-2"
            >
              {updateSaleMutation.isPending ? "Updating..." : "Update Sale"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const SaleList: React.FC = () => {
  const [filters, setFilters] = useState<TSaleListParams>({
    page: 1,
    limit: 10,
    buyerName: "",
    serialNo: "",
    paymentType: undefined,
    paymentStatus: undefined,
    startDate: "",
    endDate: "",
  });
  const queryClient = useQueryClient();

  const { data: salesData, isLoading } = useSales(filters);

  const saleRecords = salesData?.data?.sales || [];
  const pagination = salesData?.data?.pagination;

  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [selectedSale, setSelectedSale] = useState<any>('');
  
    const openDeleteModal = (id: string) => {
      setSelectedSale(id);
      setIsDeleteOpen(true);
    };
  
    const confirmDelete = async () => {
      if (!selectedSale) return;
  
      setIsDeleteOpen(false);
      handleDeleteSale(selectedSale);
    };

  const handleDeleteSale = async (id: string) => {
    try {
      await deleteSaleService(id);
      toastSuccess("Sale deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["sales"] });
    } catch (error: any) {
      toastError(error?.response?.data?.message || "Failed to delete sale");
    }
  };

  const handleChange = (e: any) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
      page: 1,
    });
  };

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <h2 className="text-2xl font-bold mb-6">Sold Cars Records</h2>

      {/* ================= FILTER SECTION ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-gray-50 p-4 rounded-lg shadow-sm">
        <input
          type="text"
          name="buyerName"
          placeholder="Search Buyer"
          value={filters.buyerName}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <input
          type="text"
          name="serialNo"
          placeholder="Car Serial No"
          value={filters.serialNo}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <select
          name="paymentType"
          value={filters.paymentType}
          onChange={handleChange}
          className="border p-2 rounded"
        >
          <option value="">All Payment Types</option>
          <option value="full">Full</option>
          <option value="credit">Credit</option>
          <option value="installment">Installment</option>
        </select>

        <select
          name="paymentStatus"
          value={filters.paymentStatus}
          onChange={handleChange}
          className="border p-2 rounded"
        >
          <option value="">All Status</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>

        <input
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={handleChange}
          className="border p-2 rounded"
        />

        <input
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={handleChange}
          className="border p-2 rounded"
        />
      </div>

      {/* ================= TABLE ================= */}
      {!isLoading &&
        <div className="overflow-x-auto border rounded-lg shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                {[
                  "Date",
                  "Buyer",
                  "Witness",
                  "Car",
                  "Amount",
                  "Remaining",
                  "Payment Type",
                  "Status",
                  "Actions",
                ].map((col) => (
                  <th
                    key={col}
                    className="px-4 py-2 text-left text-sm font-semibold text-gray-700 min-w-[150px]"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {saleRecords.map((record: any) => (
                <tr key={record._id} className="hover:bg-gray-50">
                  <td className="px-4 py-2">
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">{record.buyer.name}</td>
                  <td className="px-4 py-2">{record.witness.name}</td>
                  <td className="px-4 py-2">
                    {record.car.company} {record.car.model}
                  </td>
                  <td className="px-4 py-2">{record.amount.toLocaleString()}</td>
                  <td className="px-4 py-2">
                    {record.paymentDetails.remainingAmount}
                  </td>
                  <td className="px-4 py-2">
                    <span className="bg-blue-200 px-2 py-1 rounded-md uppercase">
                      {record.paymentDetails.type}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded-md uppercase ${record.paymentDetails.status === "paid"
                          ? "bg-green-300"
                          : record.paymentDetails.status === "partial"
                            ? "bg-yellow-300"
                            : "bg-red-300"
                        }`}
                    >
                      {record.paymentDetails.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 flex">
                    <button
                      onClick={() => setSelectedRecord(record)}
                      className="px-3 py-1 bg-blue-600 text-white rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => openDeleteModal(record?._id)}
                      className="px-3 py-1 ml-1 bg-red-600 text-white rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }

      {isLoading &&
        <div className="max-w-6xl mx-auto p-6">
          <div className="flex justify-center items-center h-64">
            <LoadingSpinner />
          </div>
        </div>
      }

      {/* ================= PAGINATION ================= */}
      {pagination && (
        <div className="flex justify-between items-center mt-6">
          <button
            disabled={ salesData?.data?.pagination?.page === 1}
            onClick={() =>
              setFilters({ ...filters, page: (filters.page || 1) - 1 })
            }
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination?.totalPages}
          </span>

          <button
             disabled={ salesData?.data?.pagination?.page ===  salesData?.data?.pagination?.totalPages}
            onClick={() =>
              setFilters({ ...filters, page: (filters.page || 1) + 1 })
            }
            className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}

      {selectedRecord && (
        <EditSaleModal
          sale={selectedRecord}
          onClose={() => setSelectedRecord(null)}
        />
      )}

      <DeleteModal title="Delete Sale Record" message="Are you sure you want to delete this sale record? This action cannot be undone."
        isOpen={isDeleteOpen} 
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        isLoading={isLoading}
      />
    </div>
  );
};

export default SaleList;
