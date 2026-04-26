import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import AuthWrapper from "./views/auth";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import VerifyOtp from "./pages/auth/VerifyOtp";
import DashboardWrapper from "./components/DashboardWrapper";
import Dashboard from "./pages/dashboard/Dashboard";
import Purchase from "./pages/purchase/Purchase";
import Companies from "./pages/companies/Companies";
import Models from "./pages/models/Models";
import EntityManagement from "./components/EntityManagement";
import Sale from "./pages/sale/Sale";
import PayablesReceivables from "./pages/finance/PayablesReceivables";
import WalletBank from "./pages/finance/WalletBank";
import CreditHistoryPage from "./pages/finance/payAbelsReciveAbelsHistory";
import TransactionHistory from "./pages/finance/transictionHistory";

/**
 * 🔐 AUTH CHECK
 * Change token key if needed
 */
const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

/**
 * 🔒 PROTECTED ROUTES (Dashboard Side)
 */
const ProtectedRoute = () => {
  // return isAuthenticated() ? <Outlet /> : <Navigate to="/login" replace />;
  return <Outlet />;
};

/**
 * 🔓 AUTH ROUTES (Login / Signup)
 * Redirect logged-in users away from auth pages
 */
const PublicRoute = () => {
  // return isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Outlet />;
  return <Outlet />;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ================= PUBLIC (AUTH) ROUTES ================= */}
        <Route element={<PublicRoute />}>
          <Route element={<AuthWrapper />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
          </Route>
        </Route>

        {/* ================= PROTECTED (DASHBOARD) ROUTES ================= */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardWrapper />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/purchase" element={<Purchase />} />
            <Route path="/sale" element={<Sale />} />
            <Route path="/payables-receivables" element={<PayablesReceivables />} />
            <Route path="/wallet-bank" element={<WalletBank />} />
            <Route path="/wallet-bank-history" element={<TransactionHistory />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/models" element={<Models />} />
            <Route path="/entities" element={<EntityManagement />} />
            <Route path="/credit-history/:personId" element={<CreditHistoryPage />} />
          </Route>
        </Route>

        {/* ================= FALLBACK ================= */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
