import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  ActivityIcon,
  StoreIcon,
  ShoppingBagIcon,
  DollarIcon,
  CheckCircleIcon,
  ClockIcon,
  UtensilsIcon,
  StarIcon,
  SparklesIcon,
} from '../components/Icons';

const AdminPanel = () => {
  const { token } = useAuth();

  const [restaurants, setRestaurants] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [feedbackMessage, setFeedbackMessage] = useState('');

  // Fetch admin metrics, restaurants, and orders
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [restRes, orderRes] = await Promise.all([
        api.getRestaurants(),
        api.getOrders(token || 'quickbite-admin-token'),
      ]);

      if (restRes.success) {
        setRestaurants(restRes.data || []);
      }
      if (orderRes.success) {
        setOrders(orderRes.data || []);
      }
    } catch (err) {
      console.error('Admin data load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [token]);

  // Handle Order Status Update (PATCH /api/v1/orders/:id/status)
  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    setFeedbackMessage('');
    try {
      const res = await api.updateOrderStatus(orderId, newStatus, token || 'quickbite-admin-token');
      if (res.success) {
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
        );
        setFeedbackMessage(`Order #${orderId.slice(-6).toUpperCase()} updated to "${newStatus}"`);
        setTimeout(() => setFeedbackMessage(''), 3500);
      }
    } catch (err) {
      alert(`Failed to update status: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Handle Restaurant Open/Close Toggle
  const handleToggleRestaurant = async (restaurantId) => {
    try {
      const res = await api.toggleRestaurantStatus(restaurantId);
      if (res.success) {
        setRestaurants((prev) =>
          prev.map((r) => (r._id === restaurantId ? { ...r, isOpen: res.data.isOpen } : r))
        );
      }
    } catch (err) {
      alert(`Failed to toggle restaurant: ${err.message}`);
    }
  };

  // Calculate Metrics
  const totalRestaurants = restaurants.length;
  const openRestaurants = restaurants.filter((r) => r.isOpen).length;
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  if (loading) {
    return (
      <div className="container" style={{ paddingTop: '4rem' }}>
        <LoadingSpinner text="Loading QuickBite Admin metrics & kitchen logs..." />
      </div>
    );
  }

  return (
    <div className="admin-panel container">
      {/* Header */}
      <div style={{ marginBottom: '2.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="section-subtitle">
              <ActivityIcon size={16} /> Operations & Dispatch Center
            </span>
            <h1 style={{ fontSize: '2.8rem', marginBottom: '0.4rem' }}>
              Admin Dashboard
            </h1>
            <p className="text-muted" style={{ fontSize: '1.05rem' }}>
              Lazy-loaded console for monitoring real-time metrics, live kitchen operations, and order statuses.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <a
              href="http://localhost:5000/db"
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-sm"
              style={{ gap: '0.5rem', textDecoration: 'none' }}
            >
              <SparklesIcon size={16} />
              <span>Live Database Studio & Schema</span>
            </a>
            <button className="btn btn-secondary btn-sm" onClick={loadDashboardData}>
              <span>Refresh Live Data</span>
            </button>
          </div>
        </div>
      </div>

      {feedbackMessage && (
        <div className="alert alert-success" style={{ animation: 'fadeIn 0.3s ease' }}>
          <CheckCircleIcon size={18} />
          <span>{feedbackMessage}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon-box">
            <ShoppingBagIcon size={24} />
          </div>
          <div>
            <div className="metric-label">Total Orders Placed</div>
            <div className="metric-value">{totalOrders}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box">
            <StoreIcon size={24} />
          </div>
          <div>
            <div className="metric-label">Partner Restaurants</div>
            <div className="metric-value">{totalRestaurants}</div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box">
            <UtensilsIcon size={24} />
          </div>
          <div>
            <div className="metric-label">Open Kitchens</div>
            <div className="metric-value" style={{ color: 'var(--status-open)' }}>
              {openRestaurants}
            </div>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon-box">
            <DollarIcon size={24} />
          </div>
          <div>
            <div className="metric-label">Gross Revenue</div>
            <div className="metric-value text-gradient">₹{totalRevenue}</div>
          </div>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div className="card-box" style={{ marginBottom: '3rem' }}>
        <div className="card-title-bar">
          <div>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.2rem' }}>Recent Customer Orders</h2>
            <p className="text-sm text-muted">
              Populated with Mongoose Customer & Restaurant documents
            </p>
          </div>
          <span
            style={{
              fontSize: '0.8rem',
              padding: '0.3rem 0.8rem',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid var(--border-subtle)',
              fontWeight: 600,
            }}
          >
            {orders.length} orders recorded
          </span>
        </div>

        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3.5rem 1rem' }}>
            <div style={{ width: '3.5rem', height: '3.5rem', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <ShoppingBagIcon size={24} />
            </div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem' }}>No orders placed yet</h3>
            <p className="text-muted" style={{ maxWidth: '400px', margin: '0 auto' }}>
              Place an order from the Order page to see live records and status controls here.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order Identifier</th>
                  <th>Customer Profile</th>
                  <th>Restaurant & Dish</th>
                  <th>Amount</th>
                  <th>Current Status</th>
                  <th>Update Status (PATCH)</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td>
                      <code style={{ fontSize: '0.85rem', color: 'var(--accent-secondary)', fontWeight: 700 }}>
                        #{order._id.slice(-6).toUpperCase()}
                      </code>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {order.customerId?.name || 'Hitansh'}
                      </div>
                      <div className="text-xs text-muted">
                        {order.customerId?.email || 'customer@quickbite.com'}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        {order.restaurantId?.name || 'Restaurant'}
                      </div>
                      <div className="text-xs text-muted">
                        {order.items?.map((it) => `${it.name} (×${it.quantity})`).join(', ') || 'Custom Dish'}
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: 'var(--text-primary)', fontSize: '1rem' }}>
                        ₹{order.totalAmount}
                      </strong>
                    </td>
                    <td>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.3rem 0.75rem',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          background:
                            order.status === 'delivered'
                              ? 'var(--status-open-bg)'
                              : order.status === 'cancelled'
                              ? 'var(--status-closed-bg)'
                              : order.status === 'preparing'
                              ? 'rgba(245, 158, 11, 0.15)'
                              : 'rgba(59, 130, 246, 0.15)',
                          color:
                            order.status === 'delivered'
                              ? 'var(--status-open)'
                              : order.status === 'cancelled'
                              ? 'var(--status-closed)'
                              : order.status === 'preparing'
                              ? '#F59E0B'
                              : '#60A5FA',
                        }}
                      >
                        ● {order.status}
                      </span>
                    </td>
                    <td>
                      <select
                        className="status-select"
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      >
                        <option value="pending">pending</option>
                        <option value="preparing">preparing</option>
                        <option value="out-for-delivery">out-for-delivery</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Kitchen Partner Controls */}
      <div className="card-box">
        <div className="card-title-bar">
          <div>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '0.2rem' }}>Kitchen Partner Controls</h2>
            <p className="text-sm text-muted">
              Toggle live operating status to test dynamic conditional badges on Restaurants & Order pages
            </p>
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Restaurant Name</th>
                <th>Cuisine</th>
                <th>Rating</th>
                <th>Operating State</th>
                <th>Toggle Action</th>
              </tr>
            </thead>
            <tbody>
              {restaurants.map((rest) => (
                <tr key={rest._id}>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <img
                        src={rest.image}
                        alt={rest.name}
                        style={{ width: '2.5rem', height: '2.5rem', borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                      />
                      <span>{rest.name}</span>
                    </div>
                  </td>
                  <td>{rest.cuisine}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#FBBF24', fontWeight: 700 }}>
                      <StarIcon size={14} />
                      <span>{rest.rating}</span>
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.3rem 0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        background: rest.isOpen ? 'var(--status-open-bg)' : 'var(--status-closed-bg)',
                        color: rest.isOpen ? 'var(--status-open)' : 'var(--status-closed)',
                      }}
                    >
                      ● {rest.isOpen ? 'OPEN NOW' : 'CLOSED'}
                    </span>
                  </td>
                  <td>
                    <button
                      className={`btn btn-sm ${rest.isOpen ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => handleToggleRestaurant(rest._id)}
                    >
                      {rest.isOpen ? 'Set Closed' : 'Set Open'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
