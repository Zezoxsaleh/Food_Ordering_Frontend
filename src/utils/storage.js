// utils/storage.js

export const getOrders = (userId) => {
  if (!userId) return [];

  try {
    const stored = localStorage.getItem(`orders_${userId}`);
    const orders = stored ? JSON.parse(stored) : [];
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
};

export const saveOrders = (userId, orders) => {
  if (!userId) return;
  localStorage.setItem(`orders_${userId}`, JSON.stringify(orders));
};

// Ratings storage functions
export const getRatings = (userId) => {
  if (!userId) return [];

  try {
    const stored = localStorage.getItem(`ratings_${userId}`);
    const ratings = stored ? JSON.parse(stored) : [];
    return Array.isArray(ratings) ? ratings : [];
  } catch {
    return [];
  }
};

export const saveRatings = (userId, ratings) => {
  if (!userId) return;
  localStorage.setItem(`ratings_${userId}`, JSON.stringify(ratings));
};

// Global ratings storage (for restaurant/delivery ratings visible to all)
export const getAllRatings = () => {
  try {
    const stored = localStorage.getItem('all_ratings');
    const ratings = stored ? JSON.parse(stored) : [];
    return Array.isArray(ratings) ? ratings : [];
  } catch {
    return [];
  }
};

export const saveAllRatings = (ratings) => {
  localStorage.setItem('all_ratings', JSON.stringify(ratings));
};

// Restaurant-Owner mapping storage functions
export const getRestaurantOwnerMappings = () => {
  try {
    const stored = localStorage.getItem('restaurant_owner_mappings');
    const mappings = stored ? JSON.parse(stored) : {};
    return typeof mappings === 'object' ? mappings : {};
  } catch {
    return {};
  }
};

export const saveRestaurantOwnerMappings = (mappings) => {
  localStorage.setItem('restaurant_owner_mappings', JSON.stringify(mappings));
};

export const assignOwnerToRestaurant = (restaurantId, ownerEmail) => {
  const mappings = getRestaurantOwnerMappings();
  mappings[restaurantId] = ownerEmail;
  saveRestaurantOwnerMappings(mappings);
};

export const removeOwnerFromRestaurant = (restaurantId) => {
  const mappings = getRestaurantOwnerMappings();
  delete mappings[restaurantId];
  saveRestaurantOwnerMappings(mappings);
};

export const getRestaurantsByOwner = (ownerEmail) => {
  const mappings = getRestaurantOwnerMappings();
  return Object.entries(mappings)
    .filter(([_, email]) => email === ownerEmail)
    .map(([restaurantId]) => restaurantId);
};

export const getOwnerForRestaurant = (restaurantId) => {
  const mappings = getRestaurantOwnerMappings();
  return mappings[restaurantId] || null;
};
