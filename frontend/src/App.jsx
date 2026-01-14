import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './core/AuthContext';
import LoginForm from './shared/components/LoginForm';

// Placeholder components for Admin and Technician apps
const AdminApp = () => {
  const { logout } = useAuth();
  return (
    <div>
      <h1>Admin Dashboard</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

const TechnicianApp = () => {
  const { logout } = useAuth();
  return (
    <div>
      <h1>Technician PWA</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

const PrivateRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return <div>Loading authentication...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  // Check if user has the required role, if a role is specified
  if (requiredRole && (!user || user.role !== requiredRole)) {
    // Optionally redirect to an unauthorized page or dashboard
    return <Navigate to="/" />; // Redirect to home or another appropriate page
  }

  return children;
};


function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route 
        path="/admin"
        element={
          <PrivateRoute requiredRole="ADMIN">
            <AdminApp />
          </PrivateRoute>
        } 
      />
      <Route 
        path="/technician"
        element={
          <PrivateRoute requiredRole="TECHNICIAN">
            <TechnicianApp />
          </PrivateRoute>
        }
      />
      {/* Redirect all other paths to login if not authenticated */}
      <Route path="*" element={isAuthenticated ? <Navigate to="/" /> : <Navigate to="/login" />} />
    </Routes>
  );
}

export default App;