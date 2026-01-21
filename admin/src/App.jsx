import React from 'react'
import { useAuth } from '@clerk/clerk-react';
import { Navigate, Route, Routes } from 'react-router';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import ProductsPage from './pages/ProductsPage';
import CustomersPage from './pages/CustomersPage';
import CustomerDetailsPage from './pages/CustomerDetailsPage';
import OrdersPage from './pages/OrdersPage';
import ContentPage from './pages/ContentPage';
import AdminsPage from './pages/AdminsPage';
import Dashboardlayout from './layouts/DashboardLayout';
import PageLoader from './components/PageLoader';

function App() {

  const { isSignedIn, isLoaded } = useAuth();

  if (!isLoaded) return <PageLoader />;

  return (
    <Routes>
      <Route path='/login' element={isSignedIn ? <Navigate to={"/dashboard"} /> : <LoginPage />} />

      <Route path='/' element={isSignedIn ? <Dashboardlayout /> : <Navigate to={"/login"} />} >
        <Route index element={<Navigate to={"dashboard"} />} />
        <Route path='dashboard' element={<DashboardPage />} />
        <Route path='products' element={<ProductsPage />} />
        <Route path='content' element={<ContentPage />} />
        <Route path='customers' element={<CustomersPage />} />
        <Route path='customers/:id' element={<CustomerDetailsPage />} />
        <Route path='orders' element={<OrdersPage />} />
        <Route path='admins' element={<AdminsPage />} />
      </Route>
    </Routes>
  )
}

export default App
