import React, { useEffect, useMemo, useState } from "react";
import api from "../../config/api";

type HistoryType = "bank" | "pocket";

type Transaction = {
  _id: string;
  accountModel: "BankAccount" | "PocketCashAccount";
  transactionType: "cashIn" | "cashOut";
  amount: number;
  reason?: string | null;
  source?: string | null;
  accountName: string;
  createdAt: string;
};

const TransactionHistory: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [historyType, setHistoryType] = useState<HistoryType | "all">("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const rowsPerPage = 10;

  const userId = localStorage.getItem("userId");

  // ================= GET TRANSACTIONS FROM API =================
  const fetchTransactions = async () => {
    if (!userId) return;

    try {
      setIsLoading(true)
      const { data } = await api.get("/api/payment/history", {
        params: {
          userId,
          page: currentPage,
          limit: rowsPerPage,
          accountType:
            historyType === "all"
              ? undefined
              : historyType === "bank"
              ? "BankAccount"
              : "PocketCashAccount",
          startDate: startDate || undefined,
          endDate: endDate || undefined,
        },
      });

      setTransactions(data.data.transactions);
      setTotalPages(data.data.pagination.totalPages);
      setIsLoading(false)
    } catch (err) {
      setIsLoading(false)
      console.error("Error fetching transaction history:", err);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [currentPage, startDate, endDate, historyType]);

  // ================= PAGINATION =================
  const filteredTransactions = useMemo(() => {
    return transactions.map((txn) => ({
      ...txn,
      type: txn.accountModel === "BankAccount" ? "bank" : "pocket",
      transactionType: txn.transactionType === "cashIn" ? "add" : "remove",
      reason: txn.reason || txn.source || "Transaction",
      date: new Date(txn.createdAt).toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    }));
  }, [transactions]);

  return (
    <div className="relative">
      {/* ================= HEADER ================= */}
      <h1 className="text-3xl font-bold text-gray-800 mb-8">
        Transaction History
      </h1>

      {/* ================= FILTER CARD ================= */}
      <div className="bg-white p-6 rounded-2xl shadow-lg mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <input
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            setCurrentPage(1);
          }}
          className="border p-3 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => {
            setEndDate(e.target.value);
            setCurrentPage(1);
          }}
          className="border p-3 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        />

        <select
          value={historyType}
          onChange={(e) => {
            setHistoryType(e.target.value as HistoryType | "all");
            setCurrentPage(1);
          }}
          className="border px-3 py-1 rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none"
        >
          <option value="all">All History</option>
          <option value="pocket">Pocket Cash</option>
          <option value="bank">Bank</option>
        </select>
      </div>

      {/* ================= TRANSACTION CARDS ================= */}
      <div className="grid gap-5">
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map((txn) => {
            const isCredit = txn.transactionType === "add";

            return (
              <div
                key={txn._id}
                className={`rounded-2xl px-2 md:px-6 py-2 shadow-md border-l-4 transition hover:shadow-xl ${
                  isCredit
                    ? "bg-green-50 border-green-500"
                    : "bg-red-50 border-red-500"
                }`}
              >
                <div className="flex justify-between items-center flex-wrap gap-4">
                  {/* LEFT SIDE */}
                  <div>
                    <p className="text-sm text-gray-500">
                      {txn.type === "bank" ? "Bank Transaction" : "Pocket Cash"}
                    </p>

                    <h3 className="text-lg font-semibold text-gray-800">
                      {txn.reason}
                    </h3>

                    <p className="text-sm text-gray-500 mt-1">{txn.date}</p>
                  </div>

                  {/* RIGHT SIDE */}
                  <div className="text-right">
                    <p
                      className={`text-xl font-bold ${
                        isCredit ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {isCredit ? "+" : "-"} RS {txn.amount.toLocaleString()}
                    </p>

                    <span
                      className={`text-xs px-3 py-1 rounded-full font-semibold ${
                        isCredit
                          ? "bg-green-200 text-green-700"
                          : "bg-red-200 text-red-700"
                      }`}
                    >
                      {isCredit ? "Added" : "Deducted"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white p-10 mt-6 rounded-2xl text-center shadow">
            <p className="text-gray-500 text-lg">No transactions found.</p>
          </div>
        )}
      </div>

      {/* ================= PAGINATION ================= */}
      {filteredTransactions.length > 0 && (
        <div className="flex justify-between items-center mt-8 bg-white p-4 rounded-xl shadow">
          <p className="text-sm text-gray-600">
            Page {currentPage} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-4 py-1 bg-gray-300 rounded disabled:opacity-50"
            >
              Prev
            </button>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-4 py-1 bg-gray-300 rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
            <div className="flex justify-center items-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-4 border-blue-600"></div>
            </div>
        </div>
          )}
    </div>
  );
};

export default TransactionHistory;