import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../config/api";
import DeleteModal from "../models/confirmationModal";

type Bank = {
  bankName: string;
  accountType: string;
  accountNumber: string;
  currentBalance: number;
  cashIn: number;
  cashOut: number;
  _id?: string;
};

const Wallet: React.FC = () => {
  // ---------------- STATE ----------------
  const navigate = useNavigate();

  const [banks, setBanks] = useState<Bank[]>([]);


  // Totals (calculated from above)
  const totalBankBalance = banks.reduce(
    (sum, bank) => sum + bank.currentBalance,
    0
  );


  const [pocketCash, setPocketCash] = useState<number>(0);
  const overallTotal = pocketCash + totalBankBalance;
  const [selectedBankIndex, setSelectedBankIndex] = useState<number | null>(
    null
  );

  const [modalType, setModalType] = useState<
    "add" | "remove" | "pocketAdd" | "pocketRemove" | null
  >(null);

  const [amount, setAmount] = useState<string>("");
  const [showFullCashDetail, setShowFullCashDetail] = useState<boolean>(false);
  const [reason, setReason] = useState<string>("");

  // NEW BANK FORM STATE
  const [newBankName, setNewBankName] = useState("");
  const [newAccountType, setNewAccountType] = useState("");
  const [newAccountNumber, setNewAccountNumber] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState<Bank | null>(null);

  const openDeleteModal = (bank: Bank) => {
    setSelectedBank(bank);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedBank) return;

    setIsDeleteOpen(false);
    handleDeleteBank(selectedBank);
  };

  // ---------------- TRANSACTION ----------------

  const handleTransaction = async () => {
    const numAmount = Number(amount);
    if (!numAmount || numAmount <= 0) return;

    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("User not logged in");
      return;
    }

    try {
      setIsLoading(true)
      let payload: any = {
        transactionType: modalType === "pocketAdd" || modalType === "add" ? "cashIn" : "cashOut",
        amount: numAmount,
        sourceOrReason: reason || undefined,
      };

      if (modalType === "pocketAdd" || modalType === "pocketRemove") {
        payload.accountType = "PocketCashAccount";
      } else if (modalType === "add" || modalType === "remove") {
        payload.accountType = "BankAccount";
        if (selectedBankIndex !== null) {
          payload.accountId = banks[selectedBankIndex]._id; // Use bank _id
        }
      }

      const { data } = await api.post("/api/payment/cash-in-out", payload);

      // Update frontend state after successful API
      const updatedAccount = data.data.account;

      if (payload.accountType === "PocketCashAccount") {
        setPocketCash(updatedAccount.currentBalance);
      } else if (payload.accountType === "BankAccount" && selectedBankIndex !== null) {
        setBanks((prev) =>
          prev.map((bank, idx) =>
            idx === selectedBankIndex ? updatedAccount : bank
          )
        );
      }

      setModalType(null);
      setAmount("");
      setReason("");
      setSelectedBankIndex(null);
      setIsLoading(false)
    } catch (error: any) {
      setIsLoading(false)
      console.error("Transaction failed:", error.response?.data || error.message);
    }
  };

  const getPocketCash = async () => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      alert("User not logged in");
      return;
    }

    try {
      setIsLoading(true);

      const { data } = await api.get(
        `api/payment/pocket-cash/${userId}`
      );

      // Set value from backend
      setPocketCash(data.data.currentBalance);

    } catch (error: any) {
      console.error("Error fetching pocket cash:", error.response?.data || error.message);
    } finally {
      setIsLoading(false);
    }
  };
  const getBanks = async () => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      alert("User not logged in");
      return;
    }
    try {
      setIsLoading(true)
      const { data } = await api.get(
        `api/payment/`,
        {
          params: {
            userId, // replace if not using JWT
            page: currentPage
          }
        }
      );

      setBanks(data.data.banks);
      setTotalPages(data.data.pagination.totalPages);
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      console.error("Error fetching banks:", error);
    } finally {
      setIsLoading(false)
    }
  };

  useEffect(() => {
    getBanks();
    getPocketCash();
  }, []);

  const handleDeleteBank = async (bank: Bank) => {
    const userId = localStorage.getItem("userId");

    if (!userId) {
      alert("User not logged in");
      return;
    }

    try {
      setIsLoading(true);

      await api.delete(`api/payment/delete-bank/${bank?._id}`, {
        params: { userId } // remove later when using JWT
      });
      getBanks();
    } catch (error) {
      console.error("Error deleting bank:", error);
      alert("Failed to delete bank");
    } finally {
      setIsLoading(false);
    }
  };

  // ADD BANK
  const handleAddBank = async () => {
    if (!newBankName || !newAccountType || !newAccountNumber) return;

    const newBank: Bank = {
      bankName: newBankName,
      accountType: newAccountType,
      accountNumber: newAccountNumber,
      currentBalance: 0,
      cashIn: 0,
      cashOut: 0,
    };

    try {
      setIsLoading(true)
      const { data } = await api.post("/api/payment/", newBank);

      setBanks((prev) => [data.data.bank, ...prev]);

      setNewBankName("");
      setNewAccountType("");
      setNewAccountNumber("");
      setIsLoading(false)
    } catch (error) {
      setIsLoading(false)
      console.error("Error creating bank:", error);
    }
    setNewBankName("");
    setNewAccountType("");
    setNewAccountNumber("");
  };

  // ---------------- PAGINATION ----------------


  return (
    <div className="relative">
      <div className="flex flex-col md:flex-row gap-3 justify-between items-center mb-2">
        <h1 className="text-3xl font-bold text-gray-800">
          Transaction History
        </h1>
        <button onClick={() => { setShowFullCashDetail(true) }}
          className="bg-blue-500 w-full md:w-auto text-white px-6 py-3 rounded-xl font-semibold shadow hover:scale-105 transition"
        >
          View Anlytics
        </button>
      </div>
      {/* ================= HEADER CARDS ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">

        {/* ===== Pocket Cash Card ===== */}
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-600 to-purple-700 text-white rounded-3xl p-5 md:p-10 shadow-2xl">
          <h1 className="text-3xl font-bold mb-6">Pocket Cash</h1>

          <p className="text-5xl font-extrabold mb-8">
            RS {pocketCash.toLocaleString()}
          </p>

          <div className="flex flex-wrap gap-4">
            <button
              onClick={() => setModalType("pocketAdd")}
              className="bg-white text-indigo-700 px-6 py-3 rounded-xl font-semibold shadow hover:scale-105 transition"
            >
              + Add Cash
            </button>

            <button
              onClick={() => setModalType("pocketRemove")}
              className="bg-white text-red-600 px-6 py-3 rounded-xl font-semibold shadow hover:scale-105 transition"
            >
              − Remove Cash
            </button>

            <button onClick={() => navigate("/wallet-bank-history")}
              className="bg-white text-gray-800 px-6 py-3 rounded-xl font-semibold shadow hover:scale-105 transition"
            >
              View History
            </button>
          </div>
        </div>

        {/* ===== Create Bank Card ===== */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-700">
            Create Bank Account
          </h2>

          <input
            type="text"
            placeholder="Bank Name"
            value={newBankName}
            onChange={(e) => setNewBankName(e.target.value)}
            className="w-full border rounded-lg p-3 mb-4 focus:ring-2 focus:ring-indigo-400 outline-none"
          />

          <input
            type="text"
            placeholder="Account Number"
            value={newAccountNumber}
            onChange={(e) => setNewAccountNumber(e.target.value)}
            className="w-full border rounded-lg p-3 mb-4 focus:ring-2 focus:ring-indigo-400 outline-none"
          />

          <input
            type="text"
            placeholder="Account Type"
            value={newAccountType}
            onChange={(e) => setNewAccountType(e.target.value)}
            className="w-full border rounded-lg p-3 mb-6 focus:ring-2 focus:ring-indigo-400 outline-none"
          />

          <button
            onClick={handleAddBank}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
          >
            Add Bank
          </button>
        </div>
      </div>

      {/* ================= TABLE (UNCHANGED) ================= */}
      <div className="bg-white shadow-lg rounded-xl overflow-auto">
        <table className="w-full text-sm text-gray-700">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="p-4 text-left min-w-[150px]">Bank</th>
              <th className="p-4 text-left min-w-[150px]">Type</th>
              <th className="p-4 text-left min-w-[150px]">Account No</th>
              <th className="p-4 text-left min-w-[150px]">Balance</th>
              <th className="p-4 text-left min-w-[150px]">Cash In</th>
              <th className="p-4 text-left min-w-[150px]">Cash Out</th>
              <th className="p-4 text-center min-w-[320px]">Actions</th>
            </tr>
          </thead>
          <tbody>
            {banks.map((bank, index) => (
              <tr onClick={() => navigate("/wallet-bank-history")}
                key={index}
                className="border-b hover:bg-gray-50 transition"
              >
                <td className="p-4 font-medium cursor-pointer">{bank.bankName}</td>
                <td className="p-4 cursor-pointer">{bank.accountType}</td>
                <td className="p-4 cursor-pointer">{bank.accountNumber}</td>
                <td className="p-4 cursor-pointer font-semibold text-blue-600">
                  {bank.currentBalance}
                </td>
                <td className="p-4 text-green-600 cursor-pointer">+{bank.cashIn}</td>
                <td className="p-4 text-red-600 cursor-pointer">-{bank.cashOut}</td>
                <td className="p-4 flex justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => {
                      setSelectedBankIndex(index);
                      setModalType("add");
                    }}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-md text-md font-bold"
                  >
                    Add Cash
                  </button>

                  <button
                    onClick={() => {
                      setSelectedBankIndex(index);
                      setModalType("remove");
                    }}
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-md text-md font-bold"
                  >
                    Remove
                  </button>

                  <button
                    onClick={() => openDeleteModal(bank)}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-md font-bold"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* PAGINATION */}
        <div className="flex justify-between items-center p-4 bg-gray-50">
          <p className="text-sm">
            Page {currentPage} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
            >
              Prev
            </button>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* ================= MODAL (UNCHANGED) ================= */}
      {modalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="bg-white rounded-xl shadow-xl w-96 p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-700">
              {modalType.includes("Add") || modalType === "add"
                ? "Add Cash"
                : "Remove Cash"}
            </h2>

            <input
              type="number"
              placeholder="Enter Amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full border rounded-lg p-2 mb-3"
            />

            <textarea
              placeholder="Enter Reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full border rounded-lg p-2 mb-4"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModalType(null)}
                className="px-4 py-2 bg-gray-300 rounded-md"
              >
                Cancel
              </button>

              <button
                onClick={handleTransaction}
                className="px-4 py-2 bg-blue-600 text-white rounded-md"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {showFullCashDetail &&
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="p-8 bg-white rounded-2xl shadow-lg max-h-[80vh] overflow-auto">

            {/* Header */}
            <div className="flex justify-between items-start">
              <h2 className="text-3xl font-bold text-gray-800 mb-8">
                Wallet Analytics
              </h2>

              <button onClick={() => { setShowFullCashDetail(false) }} className="text-gray-400 hover:text-gray-600 transition-colors"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>

            </div>

            {/* Summary Cards */}
            <div className="grid md:grid-cols-3 gap-6 mb-10">

              {/* Pocket Cash */}
              <div className="bg-gradient-to-br from-emerald-500 to-green-600 text-white rounded-xl p-6 shadow">
                <p className="text-sm opacity-90 mb-1">Pocket Cash</p>
                <h3 className="text-3xl font-bold mb-1">RS {pocketCash.toLocaleString()}</h3>
                <p className="text-sm opacity-80">Available Balance</p>
              </div>

              {/* Total Bank Balance */}
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl p-6 shadow">
                <p className="text-sm opacity-90 mb-1">Total Bank Balance</p>
                <h3 className="text-3xl font-bold mb-1">RS {totalBankBalance.toLocaleString()}</h3>
                <p className="text-sm opacity-80">
                  Across {banks.length} Bank{banks.length !== 1 && "s"}
                </p>
              </div>

              {/* Overall Total */}
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 text-white rounded-xl p-6 shadow">
                <p className="text-sm opacity-90 mb-1">Total Net Worth</p>
                <h3 className="text-3xl font-bold mb-1">RS {overallTotal.toLocaleString()}</h3>
                <p className="text-sm opacity-80">Banks + Pocket Cash Combined</p>
              </div>

            </div>

            {/* Bank Breakdown */}
            <div>
              <h4 className="text-xl font-semibold text-gray-700 mb-4">Bank Breakdown</h4>

              <div className="grid md:grid-cols-3 gap-4">
                {banks.map((bank, idx) => (
                  <div
                    key={idx}
                    className="bg-gray-50 rounded-xl p-4 shadow border hover:shadow-md transition"
                  >
                    <p className="text-gray-500 text-sm mb-1">{bank.bankName}</p>
                    <h3 className="text-2xl font-bold text-gray-800">
                      RS {bank.currentBalance.toLocaleString()}
                    </h3>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      }

      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="flex justify-center items-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
          </div>
        </div>
      )}

      <DeleteModal
        isOpen={isDeleteOpen}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={confirmDelete}
        isLoading={isLoading}
      />
    </div>
  );
};

export default Wallet;