import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  ShoppingBagIcon,
  StoreIcon,
  UtensilsIcon,
  ClockIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  ArrowRightIcon,
  TruckIcon,
  SparklesIcon,
  ActivityIcon,
} from '../components/Icons';

const OrderPage = () => {
  const { customer, token } = useAuth();
  const location = useLocation();

  // State management as strictly required by prompt
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);

  const [selectedRestaurant, setSelectedRestaurant] = useState('');
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState(customer?.address || '14 Skyline Residency, Anand, Gujarat');

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  // Popular menu suggestions mapped per restaurant with imagery & pricing
  const menuMap = {
    'Spice Symphony': [
      { name: 'Paneer Butter Masala & Garlic Naan', price: 340, image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=120&auto=format&fit=crop&q=80' },
      { name: 'Royal Chicken Dum Biryani', price: 420, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=120&auto=format&fit=crop&q=80' },
      { name: 'Dal Makhani with Jeera Rice', price: 290, image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=120&auto=format&fit=crop&q=80' },
      { name: 'Tandoori Mixed Platter', price: 480, image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=120&auto=format&fit=crop&q=80' },
    ],
    'Napoli Kitchen': [
      { name: 'Wood-Fired Margherita Pizza', price: 450, image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=120&auto=format&fit=crop&q=80' },
      { name: 'Truffle Mushroom Fettuccine', price: 520, image: 'https://images.unsplash.com/photo-1621996346565-e3d5d628169a?w=120&auto=format&fit=crop&q=80' },
      { name: 'Four-Cheese Quatro Formaggi', price: 560, image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=120&auto=format&fit=crop&q=80' },
      { name: 'Classic Coffee Tiramisu', price: 280, image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=120&auto=format&fit=crop&q=80' },
    ],
    'Tokyo Bowl': [
      { name: 'Tokyo Shoyu Chashu Ramen', price: 490, image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=120&auto=format&fit=crop&q=80' },
      { name: 'Fresh Salmon Sashimi Set', price: 680, image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=120&auto=format&fit=crop&q=80' },
      { name: 'Crispy Prawn Tempura Roll', price: 540, image: 'https://images.unsplash.com/photo-1617196034796-73dfa7b1fd56?w=120&auto=format&fit=crop&q=80' },
      { name: 'Matcha Green Tea Cheesecake', price: 310, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=120&auto=format&fit=crop&q=80' },
    ],
    'Burger Theory': [
      { name: 'Signature Double Smashed Burger', price: 390, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=120&auto=format&fit=crop&q=80' },
      { name: 'Truffle Parmesan Loaded Fries', price: 240, image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=120&auto=format&fit=crop&q=80' },
      { name: 'Crispy Fried Chicken Burger', price: 360, image: 'https://images.unsplash.com/photo-1625813506062-0aeb1d7a094b?w=120&auto=format&fit=crop&q=80' },
      { name: 'Salted Caramel Thick Milkshake', price: 210, image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=120&auto=format&fit=crop&q=80' },
    ],
    'Green Leaf Kitchen': [
      { name: 'Mediterranean Quinoa Power Bowl', price: 380, image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=120&auto=format&fit=crop&q=80' },
      { name: 'Avocado & Grilled Halloumi Wrap', price: 340, image: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=120&auto=format&fit=crop&q=80' },
      { name: 'Acai Berry Coconut Smoothie Bowl', price: 320, image: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=120&auto=format&fit=crop&q=80' },
      { name: 'Cold-Pressed Detox Juice', price: 180, image: 'https://images.unsplash.com/photo-1613478223719-2ab802602423?w=120&auto=format&fit=crop&q=80' },
    ],
  };

  // Fetch restaurants
  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const res = await api.getRestaurants();
        if (res.success && Array.isArray(res.data)) {
          setRestaurants(res.data);

          if (location.state?.restaurantId) {
            setSelectedRestaurant(location.state.restaurantId);
          } else if (res.data.length > 0) {
            const firstOpen = res.data.find((r) => r.isOpen) || res.data[0];
            setSelectedRestaurant(firstOpen._id);
          }
        }
      } catch (err) {
        setErrorMessage('Failed to load restaurant list');
      } finally {
        setLoadingRestaurants(false);
      }
    };

    loadRestaurants();
  }, [location.state]);

  const currentRestaurantObj = restaurants.find((r) => r._id === selectedRestaurant);

  // Set default item when restaurant switches
  useEffect(() => {
    if (currentRestaurantObj) {
      const suggestions = menuMap[currentRestaurantObj.name] || [
        { name: 'Chef Special Platter', price: 350 },
        { name: 'Signature House Dish', price: 400 },
      ];
      if (!itemName || !suggestions.some((s) => s.name === itemName)) {
        setItemName(suggestions[0].name);
      }
    }
  }, [selectedRestaurant, currentRestaurantObj]);

  const calculateSubtotal = () => {
    let unitPrice = 350;
    if (currentRestaurantObj && menuMap[currentRestaurantObj.name]) {
      const found = menuMap[currentRestaurantObj.name].find((item) => item.name === itemName);
      if (found) unitPrice = found.price;
    }
    return unitPrice * quantity;
  };

  const deliveryFee = 40;
  const taxesAndPackaging = 25;
  const grandTotal = calculateSubtotal() + deliveryFee + taxesAndPackaging;

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRestaurant) {
      setErrorMessage('Please select a restaurant');
      return;
    }
    if (!itemName.trim()) {
      setErrorMessage('Please specify an item to order');
      return;
    }
    if (quantity < 1) {
      setErrorMessage('Quantity must be at least 1');
      return;
    }
    if (!deliveryAddress.trim()) {
      setErrorMessage('Please enter a delivery address');
      return;
    }

    setSubmitting(true);
    setErrorMessage('');
    setMessage('');

    try {
      const subtotal = calculateSubtotal();
      const payload = {
        restaurantId: selectedRestaurant,
        items: [
          {
            name: itemName,
            quantity: Number(quantity),
            price: subtotal / quantity,
          },
        ],
        totalAmount: grandTotal,
        deliveryAddress: deliveryAddress.trim(),
      };

      const response = await api.createOrder(payload, token);

      if (response.success) {
        setMessage('Order placed successfully!');
        setCompletedOrder(response.data);
      } else {
        throw new Error(response.message || 'Failed to place order');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An error occurred while submitting your order.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setCompletedOrder(null);
    setMessage('');
    setErrorMessage('');
    setQuantity(1);
  };

  if (loadingRestaurants) {
    return (
      <div className="container" style={{ paddingTop: '4rem' }}>
        <LoadingSpinner text="Preparing fresh culinary selections..." />
      </div>
    );
  }

  return (
    <div className="container order-page">
      <div style={{ marginBottom: '2.5rem' }}>
        <span className="section-subtitle">
          <ShieldCheckIcon size={16} /> Authenticated Checkout
        </span>
        <h1 style={{ fontSize: '2.8rem', marginBottom: '0.4rem' }}>
          Craft Your Order
        </h1>
        <p className="text-muted" style={{ fontSize: '1.05rem' }}>
          Logged in as <strong style={{ color: 'var(--text-primary)' }}>{customer?.name}</strong> ({customer?.email}). Controlled state updates dynamically on every keystroke.
        </p>
      </div>

      {/* Order Confirmed Receipt View */}
      {completedOrder ? (
        <div
          className="card-box"
          style={{
            maxWidth: '680px',
            margin: '0 auto',
            textAlign: 'center',
            borderColor: 'var(--status-open)',
            boxShadow: '0 20px 50px rgba(16, 185, 129, 0.15)',
          }}
        >
          <div
            style={{
              width: '5rem',
              height: '5rem',
              borderRadius: '50%',
              background: 'rgba(16, 185, 129, 0.15)',
              color: '#10B981',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.5rem',
              boxShadow: '0 0 25px rgba(16, 185, 129, 0.25)',
            }}
          >
            <CheckCircleIcon size={36} />
          </div>

          <h2 style={{ fontSize: '2.2rem', marginBottom: '0.4rem' }}>
            Order Confirmed!
          </h2>
          <p className="text-muted" style={{ marginBottom: '2rem' }}>
            HTTP 201 Created — Your order has been securely validated and stored in MongoDB.
          </p>

          {/* Delivery Progress Bar */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'relative',
              margin: '0 auto 2.5rem',
              maxWidth: '500px',
              padding: '0 1rem',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', zIndex: 2 }}>
              <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: '#10B981', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>✓</div>
              <span className="text-xs" style={{ color: '#10B981', fontWeight: 600 }}>Received</span>
            </div>
            <div style={{ flex: 1, height: '2px', background: '#10B981', margin: '0 0.5rem -1rem' }}></div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', zIndex: 2 }}>
              <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: 'var(--accent-primary)', color: '#FFF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>2</div>
              <span className="text-xs" style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>Kitchen</span>
            </div>
            <div style={{ flex: 1, height: '2px', background: 'var(--border-subtle)', margin: '0 0.5rem -1rem' }}></div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', zIndex: 2 }}>
              <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: 'var(--bg-secondary)', border: '1px solid var(--border-medium)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>3</div>
              <span className="text-xs text-muted">Out for Delivery</span>
            </div>
          </div>

          <div
            style={{
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              padding: '1.75rem',
              textAlign: 'left',
              marginBottom: '2.5rem',
              border: '1px solid var(--border-subtle)',
            }}
          >
            <div className="summary-item-row">
              <span className="text-muted">Order Identifier:</span>
              <code style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>{completedOrder._id}</code>
            </div>
            <div className="summary-item-row">
              <span className="text-muted">Restaurant Partner:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{completedOrder.restaurantId?.name || 'Selected Restaurant'}</strong>
            </div>
            <div className="summary-item-row">
              <span className="text-muted">Dish & Quantity:</span>
              <span>{completedOrder.items?.[0]?.name} (× {completedOrder.items?.[0]?.quantity})</span>
            </div>
            <div className="summary-item-row">
              <span className="text-muted">Destination:</span>
              <span>{completedOrder.deliveryAddress}</span>
            </div>
            <div className="summary-item-row">
              <span className="text-muted">Status:</span>
              <span
                style={{
                  background: 'var(--status-open-bg)',
                  color: 'var(--status-open)',
                  padding: '0.25rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontWeight: 700,
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                }}
              >
                {completedOrder.status}
              </span>
            </div>
            <div className="summary-total-row">
              <span>Total Paid:</span>
              <span className="text-gradient">₹{completedOrder.totalAmount}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/admin" className="btn btn-primary btn-lg">
              <ActivityIcon size={18} />
              <span>View in Admin Dashboard</span>
              <ArrowRightIcon size={18} />
            </Link>
            <button className="btn btn-secondary btn-lg" onClick={handleReset}>
              <ShoppingBagIcon size={18} />
              <span>Place Another Order</span>
            </button>
          </div>
        </div>
      ) : (
        /* Order Form and Live Order Summary Grid */
        <div className="order-page-grid">
          {/* Left Form Box */}
          <div className="card-box">
            <div className="card-title-bar">
              <h2 style={{ fontSize: '1.4rem' }}>Select Menu & Address</h2>
              <span className="text-sm text-muted">Real-Time State</span>
            </div>

            {errorMessage && (
              <div className="alert alert-error">
                <span>⚠️</span> {errorMessage}
              </div>
            )}

            {message && (
              <div className="alert alert-success">
                <span>✓</span> {message}
              </div>
            )}

            <form onSubmit={handleOrderSubmit}>
              {/* 1. Choose Restaurant */}
              <div className="form-group">
                <label className="form-label">
                  <StoreIcon size={16} /> 1. Selected Restaurant *
                </label>
                <select
                  className="form-select"
                  value={selectedRestaurant}
                  onChange={(e) => setSelectedRestaurant(e.target.value)}
                  required
                >
                  {restaurants.map((restaurant) => (
                    <option key={restaurant._id} value={restaurant._id}>
                      {restaurant.name} ({restaurant.cuisine}) {restaurant.isOpen ? '• Open Now' : '• (Currently Closed)'}
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. Item Name & Quick Selection Cards */}
              <div className="form-group">
                <label className="form-label">
                  <UtensilsIcon size={16} /> 2. Item Name *
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Margherita Pizza, Butter Chicken, Ramen"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />

                {/* Popular Dishes with Mini Thumbnails */}
                {currentRestaurantObj && menuMap[currentRestaurantObj.name] && (
                  <div style={{ marginTop: '0.85rem' }}>
                    <span className="text-xs text-muted" style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 600 }}>
                      POPULAR AT {currentRestaurantObj.name.toUpperCase()}:
                    </span>
                    <div className="dish-suggestions">
                      {menuMap[currentRestaurantObj.name].map((dish) => (
                        <button
                          key={dish.name}
                          type="button"
                          className={`dish-chip ${itemName === dish.name ? 'selected' : ''}`}
                          onClick={() => setItemName(dish.name)}
                        >
                          <img src={dish.image} alt={dish.name} className="dish-chip-img" />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <strong style={{ fontSize: '0.85rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {dish.name}
                            </strong>
                            <span style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>
                              ₹{dish.price}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Quantity */}
              <div className="form-group">
                <label className="form-label">
                  <ShoppingBagIcon size={16} /> 3. Quantity *
                </label>
                <div className="quantity-stepper">
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    −
                  </button>
                  <span className="stepper-value">{quantity}</span>
                  <button
                    type="button"
                    className="stepper-btn"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              {/* 4. Delivery Address */}
              <div className="form-group">
                <label className="form-label">
                  <TruckIcon size={16} /> 4. Delivery Address *
                </label>
                <textarea
                  className="form-textarea"
                  rows="3"
                  placeholder="Enter full delivery street address, apartment number, and city..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                ></textarea>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg"
                style={{ width: '100%', marginTop: '1rem', gap: '0.6rem' }}
                disabled={submitting || (currentRestaurantObj && !currentRestaurantObj.isOpen)}
              >
                {submitting ? (
                  <span>Processing Order (POST /api/v1/orders)...</span>
                ) : currentRestaurantObj && !currentRestaurantObj.isOpen ? (
                  <span>Restaurant is Currently Closed</span>
                ) : (
                  <>
                    <ShoppingBagIcon size={18} />
                    <span>Place Order • ₹{grandTotal}</span>
                    <ArrowRightIcon size={18} />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right Live Order Summary Card */}
          <div className="card-box order-summary-card">
            <div className="card-title-bar">
              <h2 style={{ fontSize: '1.3rem' }}>ORDER SUMMARY</h2>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '0.25rem 0.6rem',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--accent-glow)',
                  color: 'var(--accent-secondary)',
                  fontWeight: 700,
                }}
              >
                LIVE STATE
              </span>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Customer:</span>
              <strong>{customer?.name || 'Hitansh'}</strong>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Restaurant:</span>
              <strong style={{ color: 'var(--text-primary)' }}>
                {currentRestaurantObj?.name || 'None Selected'}
              </strong>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Cuisine:</span>
              <span>{currentRestaurantObj?.cuisine || '—'}</span>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Item:</span>
              <span style={{ fontWeight: 600, color: 'var(--accent-secondary)', textAlign: 'right', maxWidth: '200px' }}>
                {itemName || 'No item specified'}
              </span>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Quantity:</span>
              <span>{quantity}</span>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Subtotal:</span>
              <span>₹{calculateSubtotal()}</span>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Delivery Fee:</span>
              <span>₹{deliveryFee}</span>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Taxes & Packaging:</span>
              <span>₹{taxesAndPackaging}</span>
            </div>

            <div className="summary-item-row">
              <span className="text-muted">Deliver to:</span>
              <span style={{ maxWidth: '190px', textAlign: 'right', fontSize: '0.85rem' }}>
                {deliveryAddress || 'Address required'}
              </span>
            </div>

            <div className="summary-total-row">
              <span>Estimated Total:</span>
              <span className="text-gradient">₹{grandTotal}</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
              <ShieldCheckIcon size={18} className="text-gradient" />
              <span className="text-xs text-muted">
                Authenticated Bearer token will be automatically attached upon checkout.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderPage;
