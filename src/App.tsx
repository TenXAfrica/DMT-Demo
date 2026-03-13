import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppData } from './context/AppDataContext';
import { Layout } from './components/Layout/Layout';

// View Imports
import { LandingPage } from './views/Landing/Landing';
import { AdminDashboard } from './views/Admin/AdminDashboard';
import { CollateralDashboard } from './views/CollateralManager/CollateralDashboard';
import { ClerkDashboard } from './views/InventoryClerk/ClerkDashboard';
import { InspectionDashboard } from './views/InspectionManager/InspectionDashboard';
import { InspectorApp } from './views/FieldInspector/InspectorApp';
import { BankDashboard } from './views/FinancingBank/BankDashboard';
import { ClientDashboard } from './views/Client/ClientDashboard';

// Simple Route Guard based on role
function ProtectedRoute({ 
  allowedRoles, 
  children 
}: { 
  allowedRoles?: string[]; 
  children: React.ReactNode 
}) {
  const { currentUser } = useAppData();
  
  if (!currentUser) return <Navigate to="/" replace />;
  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

export function App() {
  const { currentUser } = useAppData();

  return (
    <Routes>
      <Route path="/" element={!currentUser ? <LandingPage /> : <Navigate to="/dashboard" replace />} />
      
      {/* Wrapped all authenticated routes in the Layout which contains the Sidebar & Header */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        
        {/* Dynamic routing based on the selected persona */}
        <Route path="/dashboard" element={
          currentUser?.role === 'DMT_ADMIN' ? <AdminDashboard /> :
          currentUser?.role === 'COLLATERAL_MANAGER' ? <CollateralDashboard /> :
          currentUser?.role === 'INVENTORY_CLERK' ? <ClerkDashboard /> :
          currentUser?.role === 'INSPECTION_MANAGER' ? <InspectionDashboard /> :
          currentUser?.role === 'FIELD_INSPECTOR' ? <InspectorApp /> :
          currentUser?.role === 'FINANCING_BANK' ? <BankDashboard /> :
          currentUser?.role === 'CLIENT_DEPOSITOR' ? <ClientDashboard /> :
          <Navigate to="/" replace />
        } />

      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
