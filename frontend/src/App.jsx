import React, { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LoadingSpinner from './components/LoadingSpinner';

// Direct Page Imports
import HomePage from './pages/HomePage';
import RestaurantsPage from './pages/RestaurantsPage';
import OrderPage from './pages/OrderPage';

// Lazy Loaded Admin Page as required in prompt section 10 & 11
const AdminPanel = React.lazy(() => import('./pages/AdminPanel'));

function App() {
  return (
    <div className="app-wrapper">
      <Navbar />

      <main className="main-content">
        <Routes>
          {/* Public Home Route */}
          <Route path="/" element={<HomePage />} />

          {/* Public Restaurants Discovery Route */}
          <Route path="/restaurants" element={<RestaurantsPage />} />

          {/* Protected Order Route */}
          <Route
            path="/order"
            element={
              <ProtectedRoute>
                <OrderPage />
              </ProtectedRoute>
            }
          />

          {/* Lazy Loaded Admin Route with Suspense Fallback */}
          <Route
            path="/admin"
            element={
              <Suspense fallback={<LoadingSpinner text="Loading QuickBite Admin Center..." />}>
                <AdminPanel />
              </Suspense>
            }
          />

          {/* Catch-all 404 Route */}
          <Route
            path="*"
            element={
              <div className="container" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
                <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>404</h1>
                <p className="text-muted" style={{ marginBottom: '1.5rem' }}>
                  The page you are looking for does not exist.
                </p>
                <a href="/" className="btn btn-primary">Return Home</a>
              </div>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

export default App;
