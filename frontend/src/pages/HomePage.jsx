import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  FlameIcon,
  SparklesIcon,
  UtensilsIcon,
  ShoppingBagIcon,
  TruckIcon,
  ShieldCheckIcon,
  StarIcon,
  ChefHatIcon,
  ArrowRightIcon,
  ClockIcon,
  AwardIcon,
} from '../components/Icons';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleStartOrdering = () => {
    navigate('/order');
  };

  const popularCuisines = [
    {
      name: 'North Indian',
      items: 'Curries, Naan, Biryani',
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=300&auto=format&fit=crop&q=80',
    },
    {
      name: 'Artisan Italian',
      items: 'Pizzas, Truffle Pasta',
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300&auto=format&fit=crop&q=80',
    },
    {
      name: 'Japanese Ramen',
      items: 'Shoyu, Sashimi, Tempura',
      image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300&auto=format&fit=crop&q=80',
    },
    {
      name: 'Gourmet Burgers',
      items: 'Smashed Wagyu, Loaded Fries',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&auto=format&fit=crop&q=80',
    },
    {
      name: 'Organic Bowls',
      items: 'Quinoa, Salads, Smoothies',
      image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=300&auto=format&fit=crop&q=80',
    },
  ];

  const featuredDishes = [
    {
      name: 'Wood-Fired Margherita Pizza',
      restaurant: 'Napoli Kitchen',
      price: '₹450',
      rating: '4.9',
      image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=500&auto=format&fit=crop&q=80',
      tag: 'Chef Choice',
    },
    {
      name: 'Paneer Butter Masala & Naan',
      restaurant: 'Spice Symphony',
      price: '₹340',
      rating: '4.8',
      image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500&auto=format&fit=crop&q=80',
      tag: 'Bestseller',
    },
    {
      name: 'Tokyo Shoyu Chashu Ramen',
      restaurant: 'Tokyo Bowl',
      price: '₹490',
      rating: '4.9',
      image: 'https://images.unsplash.com/photo-1557872943-16a5ac26437e?w=500&auto=format&fit=crop&q=80',
      tag: 'Top Rated',
    },
  ];

  return (
    <div className="home-page">
      {/* 1. Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div className="hero-grid">
            {/* Left Column: Heading & CTAs */}
            <div>
              <div className="hero-badge">
                <FlameIcon size={16} />
                <span>Next-Generation Food Delivery</span>
              </div>

              <h1 className="hero-title">
                Good Food. <br />
                <span className="text-gradient">Delivered Faster.</span>
              </h1>

              <p className="hero-subtitle">
                Discover your favorite restaurants, choose what you love, and let QuickBite bring it straight to your door.
              </p>

              <div className="hero-actions">
                <Link to="/restaurants" className="btn btn-primary btn-lg">
                  <UtensilsIcon size={18} />
                  <span>Browse Restaurants</span>
                  <ArrowRightIcon size={18} />
                </Link>
                <button
                  onClick={handleStartOrdering}
                  className="btn btn-secondary btn-lg"
                >
                  <ShoppingBagIcon size={18} />
                  <span>Start Ordering</span>
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="hero-trust-row">
                <div className="trust-item">
                  <div className="trust-icon-box">
                    <TruckIcon size={18} />
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Fast Delivery</strong>
                    <span className="text-xs text-muted">~25-35 mins average</span>
                  </div>
                </div>

                <div className="trust-item">
                  <div className="trust-icon-box">
                    <StarIcon size={18} />
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Curated Quality</strong>
                    <span className="text-xs text-muted">4.5+ Verified ratings</span>
                  </div>
                </div>

                <div className="trust-item">
                  <div className="trust-icon-box">
                    <ShieldCheckIcon size={18} />
                  </div>
                  <div>
                    <strong style={{ display: 'block', color: 'var(--text-primary)' }}>Safe & Fresh</strong>
                    <span className="text-xs text-muted">100% Hygienic kitchens</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Hero Visual Card with Floating Elements */}
            <div className="hero-visual-container">
              <div className="hero-image-card">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=900&auto=format&fit=crop&q=80"
                  alt="Delicious Gourmet Dining"
                />
                <div className="hero-image-overlay">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#FBBF24', fontSize: '0.85rem' }}>
                    <StarIcon size={14} />
                    <StarIcon size={14} />
                    <StarIcon size={14} />
                    <StarIcon size={14} />
                    <StarIcon size={14} />
                    <span style={{ color: 'var(--text-primary)', fontWeight: 700, marginLeft: '0.25rem' }}>5.0</span>
                  </div>
                  <strong style={{ fontSize: '1.25rem', color: '#FFF' }}>Artisan Culinary Masterpieces</strong>
                  <span className="text-xs text-muted">Freshly prepared & safely packaged</span>
                </div>

                {/* Floating Dish 1 */}
                <div className="floating-pill floating-pill-1">
                  <img
                    src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=120&auto=format&fit=crop&q=80"
                    alt="Napoli Pizza"
                    className="floating-pill-img"
                  />
                  <div>
                    <strong style={{ fontSize: '0.9rem', display: 'block', color: 'var(--text-primary)' }}>Napoli Kitchen</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>
                      <span>Wood-Fired Pizza</span>
                      <span>•</span>
                      <span style={{ color: '#FBBF24' }}>★ 4.5</span>
                    </div>
                  </div>
                </div>

                {/* Floating Dish 2 */}
                <div className="floating-pill floating-pill-2">
                  <img
                    src="https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=120&auto=format&fit=crop&q=80"
                    alt="Tokyo Ramen"
                    className="floating-pill-img"
                  />
                  <div>
                    <strong style={{ fontSize: '0.9rem', display: 'block', color: 'var(--text-primary)' }}>Tokyo Bowl</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--status-open)' }}>
                      <span>● Open Now</span>
                      <span>•</span>
                      <span style={{ color: 'var(--text-muted)' }}>25 min delivery</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Popular Cuisines Carousel / Row */}
      <section style={{ padding: '2rem 0 4rem' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.75rem' }}>
            <div>
              <span className="section-subtitle">
                <ChefHatIcon size={16} /> Explore Flavors
              </span>
              <h2 style={{ fontSize: '2rem' }}>Popular Cuisines</h2>
            </div>
            <Link to="/restaurants" className="btn btn-outline btn-sm">
              <span>View All</span>
              <ArrowRightIcon size={14} />
            </Link>
          </div>

          <div className="cuisines-row">
            {popularCuisines.map((cuisine) => (
              <Link to="/restaurants" key={cuisine.name} className="cuisine-card">
                <div className="cuisine-img-wrap">
                  <img src={cuisine.image} alt={cuisine.name} />
                </div>
                <div>
                  <strong style={{ fontSize: '1rem', display: 'block', color: 'var(--text-primary)' }}>
                    {cuisine.name}
                  </strong>
                  <span className="text-xs text-muted" style={{ marginTop: '0.2rem', display: 'block' }}>
                    {cuisine.items}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Signature Dishes */}
      <section style={{ padding: '4rem 0', backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">
              <SparklesIcon size={16} /> Chef Specials
            </span>
            <h2 className="section-title">Trending Bites Near You</h2>
            <p className="text-muted">
              Hand-picked bestsellers prepared with premium ingredients and delivered piping hot.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
            {featuredDishes.map((dish) => (
              <div
                key={dish.name}
                style={{
                  backgroundColor: 'var(--bg-card)',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'all 0.3s ease',
                }}
              >
                <div style={{ position: 'relative', height: '220px', overflow: 'hidden' }}>
                  <img
                    src={dish.image}
                    alt={dish.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      top: '1rem',
                      left: '1rem',
                      background: 'var(--accent-gradient)',
                      color: '#FFF',
                      padding: '0.35rem 0.85rem',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    }}
                  >
                    {dish.tag}
                  </span>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '1rem',
                      right: '1rem',
                      background: 'rgba(10,12,14,0.85)',
                      padding: '0.35rem 0.7rem',
                      borderRadius: 'var(--radius-full)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      color: '#FBBF24',
                      fontSize: '0.85rem',
                      fontWeight: 700,
                    }}
                  >
                    <StarIcon size={14} />
                    <span>{dish.rating}</span>
                  </div>
                </div>

                <div style={{ padding: '1.75rem', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.4rem' }}>
                    <h3 style={{ fontSize: '1.25rem' }}>{dish.name}</h3>
                    <strong style={{ fontSize: '1.25rem', color: 'var(--accent-secondary)' }}>{dish.price}</strong>
                  </div>
                  <span className="text-sm text-muted" style={{ marginBottom: '1.5rem' }}>
                    From <strong>{dish.restaurant}</strong>
                  </span>
                  <div style={{ marginTop: 'auto' }}>
                    <Link
                      to="/order"
                      className="btn btn-primary btn-sm"
                      style={{ width: '100%', gap: '0.5rem' }}
                    >
                      <ShoppingBagIcon size={15} />
                      <span>Order This Dish</span>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. How QuickBite Works Section */}
      <section style={{ padding: '5rem 0' }}>
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">
              <AwardIcon size={16} /> Seamless Experience
            </span>
            <h2 className="section-title">How QuickBite Works</h2>
            <p className="text-muted">
              Three simple steps to satisfy your cravings with zero friction.
            </p>
          </div>

          <div className="steps-grid">
            {/* Step 1 */}
            <div className="step-card">
              <span className="step-number">01</span>
              <div className="step-icon-box">
                <UtensilsIcon size={28} />
              </div>
              <h3>1. Discover</h3>
              <p>
                Browse verified top-rated restaurants, cuisines, and chef-curated specialty menus in your local area.
              </p>
            </div>

            {/* Step 2 */}
            <div className="step-card">
              <span className="step-number">02</span>
              <div className="step-icon-box">
                <ShoppingBagIcon size={28} />
              </div>
              <h3>2. Choose</h3>
              <p>
                Select your favorite dishes, customize quantities in real-time, and specify your precise delivery destination.
              </p>
            </div>

            {/* Step 3 */}
            <div className="step-card">
              <span className="step-number">03</span>
              <div className="step-icon-box">
                <TruckIcon size={28} />
              </div>
              <h3>3. Enjoy</h3>
              <p>
                Place the order with secure Bearer token authorization, monitor status in real-time, and savor delicious fresh food.
              </p>
            </div>
          </div>

          {/* Promotional Banner */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(255,83,42,0.18) 0%, rgba(245,158,11,0.1) 50%, rgba(22,26,29,0.95) 100%)',
              border: '1px solid var(--border-accent)',
              borderRadius: 'var(--radius-xl)',
              padding: '3.5rem 2.5rem',
              textAlign: 'center',
              boxShadow: 'var(--shadow-md)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                background: 'var(--accent-gradient)',
                color: '#FFF',
                padding: '0.4rem 1rem',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8rem',
                fontWeight: 800,
                letterSpacing: '0.05em',
                marginBottom: '1rem',
                textTransform: 'uppercase',
              }}
            >
              🎉 Special Promotion
            </span>
            <h3 style={{ fontSize: '2.4rem', marginBottom: '0.85rem' }}>
              Hungry? Get 20% Off Your First Order!
            </h3>
            <p className="text-secondary" style={{ maxWidth: '560px', margin: '0 auto 2rem', fontSize: '1.05rem' }}>
              Use coupon code <strong style={{ color: 'var(--accent-secondary)' }}>FIRSTBITE</strong> at checkout to enjoy authentic meals from our top restaurant partners.
            </p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/restaurants" className="btn btn-primary btn-lg">
                <UtensilsIcon size={18} />
                <span>Explore Restaurants</span>
              </Link>
              <Link to="/order" className="btn btn-secondary btn-lg">
                <ShoppingBagIcon size={18} />
                <span>Order Now</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
