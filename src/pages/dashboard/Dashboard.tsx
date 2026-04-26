import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo";
import api from "../../config/api";

interface PurchaseSummary {
  totalCars: number;
  totalAmount: number;
}

interface PendingPaymentsSummary {
  creditCars: number;
  creditRemainingAmount: number;
  installmentCars: number;
  installmentRemainingAmount: number;
  totalCars: number;
  totalRemainingAmount: number;
}

interface PendingSale {
  _id: string;
  buyer: {
    name: string;
    phone1?: string;
  };
  car: {
    company: string;
    carModel: string;
    registration: string;
  };
  paymentDetails: {
    type: "credit" | "installment";
    remainingAmount: number;
    receivedAmount: number;
    totalAmount: number;
    nextPaymentDate?: string;
    installments?: Array<{
      amount: number;
      date: string;
      status: string;
    }>;
  };
  date: string;
}

export default function Dashboard() {
  const [purchaseSummary, setPurchaseSummary] = useState<PurchaseSummary | null>(null);
  const [pendingSummary, setPendingSummary] = useState<PendingPaymentsSummary | null>(null);
  const [pendingDetails, setPendingDetails] = useState<PendingSale[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"credit" | "installment" | "all">("all");

  // Fetch purchase summary
  const getPurchaseSummary = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get(`api/purchases/summary`);
      setPurchaseSummary(data.data);
    } catch (error: any) {
      console.error("Error fetching purchase summary:", error.response?.data || error.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch pending payments summary
  const getPendingPaymentsSummary = async () => {
    try {
      const { data } = await api.get(`api/sales/pending-payments-summary`);
      setPendingSummary(data.data);
    } catch (error: any) {
      console.error("Error fetching pending payments:", error.response?.data || error.message);
    }
  };

  // Fetch full pending details when modal opens
  const getPendingDetails = async () => {
    try {
      const { data } = await api.get(`api/sales/remaining-amounts?limit=1000`);
      setPendingDetails(data.data.sales || []);
    } catch (error: any) {
      console.error("Error fetching pending details:", error.response?.data || error.message);
    }
  };

  const handleCardClick = () => {
    getPendingDetails();
    setIsModalOpen(true);
  };

  useEffect(() => {
    getPurchaseSummary();
    getPendingPaymentsSummary();
  }, []);

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-PK", {
      style: "currency",
      currency: "PKR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Filter details based on active tab
  const filteredDetails = pendingDetails.filter((sale) => {
    if (activeTab === "all") return true;
    return sale.paymentDetails.type === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between flex-wrap">
          <div>
            <h2 className="text-3xl font-bold mb-2">Welcome to Pak Motors</h2>
            <p className="text-blue-100 text-lg">
              Your automotive business dashboard
            </p>
          </div>
          <Logo size="xl" showText={true} className="opacity-90" />
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 flex flex-col gap-4">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Purchased Cars Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Purchased Cars</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {isLoading ? (
                      <span className="animate-pulse">...</span>
                    ) : (
                      purchaseSummary?.totalCars ?? 0
                    )}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg text-2xl">
                  🚗
                </div>
              </div>
            </div>

            {/* Total Purchase Amount Card */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Purchased Car Amount</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {isLoading ? (
                      <span className="animate-pulse">...</span>
                    ) : (
                      formatCurrency(purchaseSummary?.totalAmount ?? 0)
                    )}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg text-2xl">
                  💰
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Total purchase value
              </p>
            </div>

            {/* Pending Payments Card - CLICKABLE */}
            <button
              onClick={handleCardClick}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-amber-300 transition-all duration-300 text-left group relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-amber-100 rounded-full -mr-10 -mt-10 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>

              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-sm font-medium text-gray-600 flex items-center gap-1">
                    Pending Payments
                    <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                      Click
                    </span>
                  </p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">
                    {isLoading ? (
                      <span className="animate-pulse">...</span>
                    ) : (
                      pendingSummary?.totalCars ?? 0
                    )}
                  </p>
                  <p className="text-sm font-semibold text-amber-600 mt-1">
                    {formatCurrency(pendingSummary?.totalRemainingAmount ?? 0)}
                  </p>
                </div>
                <div className="p-3 bg-amber-100 rounded-lg text-2xl group-hover:scale-110 transition-transform">
                  ⏳
                </div>
              </div>

              <div className="mt-3 flex gap-2 text-xs relative z-10">
                <span className="bg-red-100 text-red-700 px-2 py-1 rounded">
                  Credit: {pendingSummary?.creditCars ?? 0}
                </span>
                <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded">
                  Installment: {pendingSummary?.installmentCars ?? 0}
                </span>
              </div>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Quick Actions
            </h3>
            <div className="grid md:flex md:justify-between flex-wrap gap-4">
              <Link
                to="/purchase"
                className="p-4 w-full md:w-auto text-center rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors"
              >
                <div className="text-2xl mb-2">🛒</div>
                <p className="text-sm font-medium text-gray-700">
                  Purchase Car
                </p>
              </Link>
              <Link to="/sale" className="p-4 w-full md:w-auto text-center rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <div className="text-2xl mb-2">💰</div>
                <p className="text-sm font-medium text-gray-700">Sale Car</p>
              </Link>
              <Link to="/payables-receivables" className="p-4 w-full md:w-auto text-center rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <div className="text-2xl mb-2">🔄</div>
                <p className="text-sm font-medium text-gray-700">Payable Reciveable</p>
              </Link>
              <Link to="/wallet-bank" className="p-4 text-center w-full md:w-auto rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-colors">
                <div className="text-2xl mb-2">💵</div>
                <p className="text-sm font-medium text-gray-700">Banks & Wallet</p>
              </Link>
            </div>
          </div>
        </div>
        <div className="w-full">
          <div className="bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 rounded-2xl p-1 shadow-xl h-full">
            <div className="bg-white rounded-xl h-full flex flex-col">
              {/* Header */}
              <div className="p-5 bg-gradient-to-r from-rose-50 to-pink-50 rounded-t-xl border-b border-pink-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-r from-rose-500 to-pink-500 rounded-lg shadow-lg">
                      <span className="text-xl">🔔</span>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">Upcoming Payments</h3>
                      <p className="text-xs text-rose-600 font-medium">Next 7 Days</p>
                    </div>
                  </div>
                  <span className="bg-rose-100 text-rose-700 text-xs font-bold px-3 py-1 rounded-full">
                    5 Due
                  </span>
                </div>

                {/* Total Amount Summary */}
                <div className="mt-4 p-3 bg-white rounded-lg shadow-sm border border-pink-100">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Total to Collect</p>
                  <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-purple-600">
                    Rs 2,450,000
                  </p>
                </div>
              </div>

              {/* Scrollable List - HARDCODED STATIC DATA */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-[400px]">

                {/* Card 1 - Urgent (Today) */}
                <div className="relative bg-white rounded-xl p-4 border-l-4 border-red-500 shadow-sm">
                  <div className="absolute -top-2 -right-2 text-xs font-bold px-2 py-1 rounded-full shadow-md bg-red-500 text-white animate-pulse">
                    Today
                  </div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">Ahmad Khan</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                        <span className="px-2 py-0.5 rounded font-medium bg-red-100 text-red-700">
                          credit
                        </span>
                        <span className="truncate">Toyota Corolla</span>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">📅 28 Feb 2025</span>
                        <span className="flex items-center gap-1">📞 0300-1234567</span>
                      </div>
                    </div>
                    <div className="text-right ml-3">
                      <p className="text-lg font-bold text-rose-600">Rs 450,000</p>
                      <p className="text-[10px] text-gray-400">remaining</p>
                    </div>
                  </div>
                </div>

                {/* Card 2 - Tomorrow */}
                <div className="relative bg-white rounded-xl p-4 border-l-4 border-red-400 shadow-sm">
                  <div className="absolute -top-2 -right-2 text-xs font-bold px-2 py-1 rounded-full shadow-md bg-red-400 text-white">
                    1d
                  </div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">Muhammad Ali</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                        <span className="px-2 py-0.5 rounded font-medium bg-purple-100 text-purple-700">
                          installment
                        </span>
                        <span className="truncate">Honda Civic</span>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">📅 01 Mar 2025</span>
                        <span className="flex items-center gap-1">📞 0301-9876543</span>
                      </div>
                    </div>
                    <div className="text-right ml-3">
                      <p className="text-lg font-bold text-rose-600">Rs 320,000</p>
                      <p className="text-[10px] text-gray-400">remaining</p>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="mt-3 pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>2 / 6</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-full rounded-full w-[33%]" />
                    </div>
                  </div>
                </div>

                {/* Card 3 - 3 days */}
                <div className="relative bg-white rounded-xl p-4 border-l-4 border-amber-400 shadow-sm">
                  <div className="absolute -top-2 -right-2 text-xs font-bold px-2 py-1 rounded-full shadow-md bg-amber-400 text-white">
                    3d
                  </div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">Usman Ghani</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                        <span className="px-2 py-0.5 rounded font-medium bg-red-100 text-red-700">
                          credit
                        </span>
                        <span className="truncate">Suzuki Alto</span>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">📅 03 Mar 2025</span>
                        <span className="flex items-center gap-1">📞 0302-4567890</span>
                      </div>
                    </div>
                    <div className="text-right ml-3">
                      <p className="text-lg font-bold text-rose-600">Rs 180,000</p>
                      <p className="text-[10px] text-gray-400">remaining</p>
                    </div>
                  </div>
                </div>

                {/* Card 4 - 5 days */}
                <div className="relative bg-white rounded-xl p-4 border-l-4 border-amber-400 shadow-sm">
                  <div className="absolute -top-2 -right-2 text-xs font-bold px-2 py-1 rounded-full shadow-md bg-amber-400 text-white">
                    5d
                  </div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">Bilal Ahmed</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                        <span className="px-2 py-0.5 rounded font-medium bg-purple-100 text-purple-700">
                          installment
                        </span>
                        <span className="truncate">Kia Sportage</span>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">📅 05 Mar 2025</span>
                        <span className="flex items-center gap-1">📞 0303-1122334</span>
                      </div>
                    </div>
                    <div className="text-right ml-3">
                      <p className="text-lg font-bold text-rose-600">Rs 850,000</p>
                      <p className="text-[10px] text-gray-400">remaining</p>
                    </div>
                  </div>
                  {/* Progress Bar */}
                  <div className="mt-3 pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between text-[10px] text-gray-500 mb-1">
                      <span>Progress</span>
                      <span>4 / 8</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-full rounded-full w-[50%]" />
                    </div>
                  </div>
                </div>

                {/* Card 5 - 6 days */}
                <div className="relative bg-white rounded-xl p-4 border-l-4 border-emerald-400 shadow-sm">
                  <div className="absolute -top-2 -right-2 text-xs font-bold px-2 py-1 rounded-full shadow-md bg-emerald-400 text-white">
                    6d
                  </div>
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 truncate">Farooq Sheikh</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-600">
                        <span className="px-2 py-0.5 rounded font-medium bg-red-100 text-red-700">
                          credit
                        </span>
                        <span className="truncate">Hyundai Tucson</span>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">📅 06 Mar 2025</span>
                        <span className="flex items-center gap-1">📞 0304-5566778</span>
                      </div>
                    </div>
                    <div className="text-right ml-3">
                      <p className="text-lg font-bold text-rose-600">Rs 650,000</p>
                      <p className="text-[10px] text-gray-400">remaining</p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Footer */}
              <div className="p-4 bg-gradient-to-r from-rose-50 to-pink-50 rounded-b-xl border-t border-pink-100">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">2 urgent payments</span>
                  <button className="text-rose-600 font-medium hover:text-rose-700 transition-colors">
                    View All →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Beautiful Modal Popup */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setIsModalOpen(false)}
          ></div>

          {/* Modal Content */}
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[85vh] overflow-auto animate-in fade-in zoom-in duration-300">

              {/* Header */}
              <div className="bg-gradient-to-r from-sky-500 to-blue-500 p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-2xl font-bold flex items-center gap-2">
                      ⏳ Pending Payments Details
                    </h3>
                    <p className="text-amber-100 mt-1">
                      Total Remaining: {formatCurrency(pendingSummary?.totalRemainingAmount ?? 0)}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsModalOpen(false)}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Summary Cards in Modal */}
                <div className="grid grid-cols-3 gap-4 mt-4">
                  <div className="bg-white/20 backdrop-blur rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold">{pendingSummary?.totalCars}</p>
                    <p className="text-xs text-amber-100">Total Cars</p>
                  </div>
                  <div className="bg-white/20 backdrop-blur rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold">{pendingSummary?.creditCars}</p>
                    <p className="text-xs text-amber-100">Credit</p>
                  </div>
                  <div className="bg-white/20 backdrop-blur rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold">{pendingSummary?.installmentCars}</p>
                    <p className="text-xs text-amber-100">Installments</p>
                  </div>
                </div>
              </div>

              {/* Filter Tabs */}
              <div className="border-b border-gray-200 px-6 py-3 bg-gray-50">
                <div className="flex gap-2">
                  {(["all", "credit", "installment"] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${activeTab === tab
                        ? "bg-blue-500 text-white shadow-md"
                        : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                        }`}
                    >
                      {tab === "all" ? "All Cars" : tab}
                      <span className="ml-2 text-xs bg-white/30 px-2 py-0.5 rounded-full">
                        {tab === "all"
                          ? pendingDetails.length
                          : pendingDetails.filter(s => s.paymentDetails.type === tab).length
                        }
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Table Content */}
              <div className="overflow-y-auto max-h-[50vh] p-6">
                {filteredDetails.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <div className="text-4xl mb-2">🎉</div>
                    <p>No pending payments found</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredDetails.map((sale) => (
                      <div
                        key={sale._id}
                        className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:border-amber-300 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`text-xs font-bold px-2 py-1 rounded ${sale.paymentDetails.type === "credit"
                                ? "bg-red-100 text-red-700"
                                : "bg-purple-100 text-purple-700"
                                }`}>
                                {sale.paymentDetails.type.toUpperCase()}
                              </span>
                              <span className="text-sm text-gray-500">
                                {formatDate(sale.date)}
                              </span>
                            </div>

                            <h4 className="font-semibold text-gray-900">
                              {sale.car.company} {sale.car.carModel}
                            </h4>
                            <p className="text-sm text-gray-600">
                              Reg: {sale.car.registration}
                            </p>
                            <p className="text-sm text-gray-600">
                              Buyer: {sale.buyer.name}
                            </p>
                            {sale.buyer.phone1 && (
                              <p className="text-sm text-gray-500">
                                📞 {sale.buyer.phone1}
                              </p>
                            )}
                          </div>

                          <div className="text-right">
                            <p className="text-lg font-bold text-amber-600">
                              {formatCurrency(sale.paymentDetails.remainingAmount)}
                            </p>
                            <p className="text-xs text-gray-500">
                              Remaining
                            </p>
                            <div className="mt-2 text-xs text-gray-600 bg-white px-2 py-1 rounded border">
                              Received: {formatCurrency(sale.paymentDetails.receivedAmount)}
                            </div>
                            {sale.paymentDetails.nextPaymentDate && (
                              <p className="text-xs text-red-600 mt-1 font-medium">
                                Next: {formatDate(sale.paymentDetails.nextPaymentDate)}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Installment Progress */}
                        {sale.paymentDetails.type === "installment" && sale.paymentDetails.installments && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="text-gray-600">Installment Progress</span>
                              <span className="text-gray-500">
                                {sale.paymentDetails.installments.filter(i => i.status === "paid").length} / {sale.paymentDetails.installments.length} Paid
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-500 h-2 rounded-full transition-all"
                                style={{
                                  width: `${(sale.paymentDetails.installments.filter(i => i.status === "paid").length / sale.paymentDetails.installments.length) * 100}%`
                                }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="border-t border-gray-200 p-4 bg-gray-50 flex justify-between items-center">
                <p className="text-sm text-gray-600">
                  Showing {filteredDetails.length} of {pendingDetails.length} records
                </p>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}