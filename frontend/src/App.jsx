import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import toast, { Toaster } from 'react-hot-toast'
import Home from './pages/Home';
import Login from './pages/Login';
import Navbar from './components/Navbar';
import MakeTransaction from './pages/MakeTransaction';
import BuyStock from './pages/BuyStock';
import Expenses from './pages/Expenses';
import StaffSalary from './pages/StaffSalary';
import OrderedStock from './pages/OrderedStock';
import axios from 'axios';
import ViewTransactions from './pages/ViewTransactions';
import DailyReport from './pages/DailyReport';
import PickReport from './pages/PickReport';
import FutureOrder from './pages/FutureOrder';
import ViewFutureOrders from './pages/ViewFutureOrders';
import ReportCredit from './pages/ReportCredit';
import ViewCreditReports from './pages/ViewCreditReports';
import AddStockItems from './pages/AddStockItems';
import PickTransactionDate from './pages/PickTransactionDate';
import Replacement from './pages/Replacement';
import ViewReplacements from './pages/ViewReplacements';
import { authContext } from './authContext';
import ReorderInsights from './pages/ReorderInsights';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = React.useContext(authContext);
  return isAuthenticated ? children : <Login />;
};

const App = () => {

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  useEffect(() => {
    const fetchAuthentication = async () => {
      try {
        const response = await axios.get('/auth/authenticationstate', { withCredentials: true });
        if (response.data.success) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        const errorMessage =
          error?.response?.data?.message || error?.message || "Something went wrong";
        toast.error(errorMessage);
      }
    };

    fetchAuthentication();
  }, []);



  return (
    <authContext.Provider value={{ isAuthenticated, setIsAuthenticated }}>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/transaction" element={<ProtectedRoute><MakeTransaction /></ProtectedRoute>} />
          <Route path="/buystock" element={<ProtectedRoute><BuyStock /></ProtectedRoute>} />
          <Route path="/staffsalary" element={<ProtectedRoute><StaffSalary /></ProtectedRoute>} />
          <Route path="/orderedstock" element={<ProtectedRoute><OrderedStock /></ProtectedRoute>} />
          <Route path="/viewtransactions" element={<ProtectedRoute><ViewTransactions /></ProtectedRoute>} />
          <Route path="/dailyreport" element={<ProtectedRoute><DailyReport /></ProtectedRoute>} />
          <Route path="/pickreport" element={<ProtectedRoute><PickReport /></ProtectedRoute>} />
          <Route path="/futureorder" element={<ProtectedRoute><FutureOrder /></ProtectedRoute>} />
          <Route path="/viewfutureorders" element={<ProtectedRoute><ViewFutureOrders /></ProtectedRoute>} />
          <Route path="/reportcredit" element={<ProtectedRoute><ReportCredit /></ProtectedRoute>} />
          <Route path="/viewcreditreports" element={<ProtectedRoute><ViewCreditReports /></ProtectedRoute>} />
          <Route path="/addstockitems" element={<ProtectedRoute><AddStockItems /></ProtectedRoute>} />
          <Route path="/picktransactiondate" element={<ProtectedRoute><PickTransactionDate /></ProtectedRoute>} />
          <Route path="/replacement" element={<ProtectedRoute><Replacement /></ProtectedRoute>} />
          <Route path="/viewreplacements" element={<ProtectedRoute><ViewReplacements /></ProtectedRoute>} />
          <Route path="/insights" element={<ProtectedRoute><ReorderInsights /></ProtectedRoute>} />
        </Routes>
        <Toaster />
      </BrowserRouter>
    </authContext.Provider>
  );
}

export default App