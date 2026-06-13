import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Import Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Analytics from './pages/Analytics';
import PublicStats from './pages/PublicStats';
import PreviewPage from './pages/PreviewPage';

// React Hot Toast
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/stats/:shortCode" element={<PublicStats />} />
          <Route path="/preview/:shortCode" element={<PreviewPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics/:urlId"
            element={
              <ProtectedRoute>
                <Analytics />
              </ProtectedRoute>
            }
          />

          {/* Catch-all Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111111',
            color: '#ffffff',
            border: '1px solid rgba(0, 180, 255, 0.2)',
            fontFamily: 'Space Grotesk, sans-serif',
            fontSize: '13px',
            borderRadius: '0px'
          },
          success: {
            iconTheme: {
              primary: '#00b4ff',
              secondary: '#000000'
            }
          },
          error: {
            iconTheme: {
              primary: '#ff0066',
              secondary: '#ffffff'
            }
          }
        }}
      />
    </AuthProvider>
  );
}

export default App;
