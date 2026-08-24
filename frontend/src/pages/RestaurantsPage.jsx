import React, { useState, useEffect } from 'react';
import api from '../services/api';
import RestaurantCard from '../components/RestaurantCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { SearchIcon, UtensilsIcon, SparklesIcon, CompassIcon } from '../components/Icons';

const RestaurantsPage = () => {
  // Required states as specified in prompt
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState('All');

  // Fetch restaurants on mount using useEffect
  const fetchRestaurants = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.getRestaurants();
      if (response.success && Array.isArray(response.data)) {
        setRestaurants(response.data);
      } else {
        throw new Error('Invalid data format received from server');
      }
    } catch (err) {
      setError(err.message || 'Unable to connect to restaurants server. Please verify your backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  // Filter already-fetched restaurants by search term & cuisine without creating new API requests
  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesSearch =
      restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCuisine =
      selectedCuisine === 'All' ||
      restaurant.cuisine.toLowerCase() === selectedCuisine.toLowerCase();

    return matchesSearch && matchesCuisine;
  });

  const cuisinesList = [
    { label: 'All', icon: '🍽️' },
    { label: 'Indian', icon: '🍛' },
    { label: 'Italian', icon: '🍕' },
    { label: 'Japanese', icon: '🍜' },
    { label: 'American', icon: '🍔' },
    { label: 'Vegetarian', icon: '🥗' },
  ];

  return (
    <div className="restaurants-page container">
      {/* Top Heading Section */}
      <div className="restaurants-header-bar">
        <div>
          <span className="section-subtitle">
            <CompassIcon size={16} /> Verified Culinary Partners
          </span>
          <h1 style={{ fontSize: '2.8rem', marginBottom: '0.5rem' }}>
            Find Your Next Favorite Bite
          </h1>
          <p className="text-muted" style={{ fontSize: '1.05rem' }}>
            Explore authentic flavors, chef specials, and verified food-tech kitchens delivering straight to you.
          </p>
        </div>

        {/* Search Bar & Cuisine Filter Pills */}
        <div className="search-filter-wrapper">
          <div className="search-input-box">
            <span className="search-icon">
              <SearchIcon size={19} />
            </span>
            <input
              type="text"
              className="search-input"
              placeholder="Search restaurants or cuisines (e.g. Indian, Italian, Pizza)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="cuisine-filter-pills">
            {cuisinesList.map((cuisine) => (
              <button
                key={cuisine.label}
                className={`filter-pill ${selectedCuisine === cuisine.label ? 'active' : ''}`}
                onClick={() => setSelectedCuisine(cuisine.label)}
              >
                <span>{cuisine.icon}</span>
                <span>{cuisine.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Count Indicator */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <span className="text-sm text-muted">
            Showing <strong style={{ color: 'var(--text-primary)' }}>{filteredRestaurants.length}</strong> of {restaurants.length} partner kitchens
          </span>
          {(searchTerm || selectedCuisine !== 'All') && (
            <button
              className="btn btn-sm btn-outline"
              onClick={() => {
                setSearchTerm('');
                setSelectedCuisine('All');
              }}
            >
              <span>Clear Active Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <LoadingSpinner text="Finding great food near you…" />
      )}

      {/* Error State */}
      {!loading && error && (
        <div
          style={{
            textAlign: 'center',
            padding: '3.5rem 2rem',
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
          }}
        >
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h3 style={{ marginBottom: '0.5rem', color: '#F87171' }}>Could Not Load Restaurants</h3>
          <p className="text-muted" style={{ maxWidth: '480px', margin: '0 auto 1.5rem' }}>
            {error}
          </p>
          <button className="btn btn-primary" onClick={fetchRestaurants}>
            <span>Try Again</span>
          </button>
        </div>
      )}

      {/* Success State - Restaurant Card Grid */}
      {!loading && !error && filteredRestaurants.length > 0 && (
        <div className="restaurant-grid">
          {filteredRestaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant._id}
              id={restaurant._id}
              name={restaurant.name}
              cuisine={restaurant.cuisine}
              rating={restaurant.rating}
              isOpen={restaurant.isOpen}
              image={restaurant.image}
              description={restaurant.description}
            />
          ))}
        </div>
      )}

      {/* Empty Search State */}
      {!loading && !error && filteredRestaurants.length === 0 && restaurants.length > 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '4.5rem 2rem',
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', background: 'rgba(255,83,42,0.1)', color: 'var(--accent-primary)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
            <UtensilsIcon size={28} />
          </div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>No matching restaurants found</h3>
          <p className="text-muted" style={{ maxWidth: '450px', margin: '0 auto 1.5rem' }}>
            No restaurants matched "{searchTerm}" for the "{selectedCuisine}" filter. Try searching for another cuisine or restaurant name.
          </p>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchTerm('');
              setSelectedCuisine('All');
            }}
          >
            <span>Reset Search & Filters</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default RestaurantsPage;
