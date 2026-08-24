import React from 'react';
import { useNavigate } from 'react-router-dom';
import { StarIcon, ClockIcon, ArrowRightIcon, UtensilsIcon } from './Icons';

/**
 * RestaurantCard Component
 * Reusable card displaying restaurant metadata and dynamic open/closed status
 */
const RestaurantCard = ({
  name,
  cuisine,
  rating,
  isOpen = true,
  image,
  description,
  id,
}) => {
  const navigate = useNavigate();

  // Curated high-resolution food photography
  const fallbackImages = {
    Indian: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=900&auto=format&fit=crop&q=80',
    Italian: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&auto=format&fit=crop&q=80',
    Japanese: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=900&auto=format&fit=crop&q=80',
    American: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&auto=format&fit=crop&q=80',
    Vegetarian: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=900&auto=format&fit=crop&q=80',
  };

  const displayImage = image || fallbackImages[cuisine] || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&auto=format&fit=crop&q=80';

  const handleOrderClick = () => {
    navigate('/order', { state: { restaurantId: id, restaurantName: name } });
  };

  return (
    <div className="restaurant-card">
      <div className="restaurant-image-wrap">
        <img src={displayImage} alt={name} loading="lazy" />
        <div className="restaurant-image-gradient"></div>

        {/* Dynamic Status Requirement using Conditional/Ternary */}
        <div className={`status-badge ${isOpen === true ? 'open' : 'closed'}`}>
          <span className="status-dot"></span>
          <span>{isOpen === true ? 'Open Now' : 'Closed'}</span>
        </div>

        {/* Rating Badge */}
        <div className="rating-badge">
          <StarIcon size={14} />
          <span>{typeof rating === 'number' ? rating.toFixed(1) : rating}</span>
        </div>
      </div>

      <div className="restaurant-content">
        <div className="restaurant-header-row">
          <h3 className="restaurant-title">{name}</h3>
        </div>

        <div className="cuisine-tag">
          <UtensilsIcon size={14} />
          <span>{cuisine} Specialty</span>
        </div>

        {description && (
          <p className="restaurant-description">{description}</p>
        )}

        <div className="restaurant-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            <ClockIcon size={15} />
            <span>{isOpen ? '20-30 mins' : 'Opens 10 AM'}</span>
          </div>

          <button
            className={`btn btn-sm ${isOpen ? 'btn-primary' : 'btn-secondary'}`}
            onClick={handleOrderClick}
            disabled={!isOpen}
          >
            <span>{isOpen ? 'Order Now' : 'Closed'}</span>
            {isOpen && <ArrowRightIcon size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestaurantCard;
