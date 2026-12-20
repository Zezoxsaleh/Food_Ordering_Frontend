import { RESTAURANTS } from '../data/restaurants'
import { OFFERS } from '../data/offers'
import { getOrders, saveOrders, getRatings, saveRatings, getAllRatings, saveAllRatings, getRestaurantOwnerMappings, saveRestaurantOwnerMappings, assignOwnerToRestaurant as assignOwnerToRestaurantStorage, removeOwnerFromRestaurant as removeOwnerFromRestaurantStorage, getRestaurantsByOwner, getOwnerForRestaurant } from './storage'
import { PROMO_CODES } from '../data/promocodes'
import { ORDER_STATUS, STATUS_FLOW } from './constants'

// Re-export ORDER_STATUS and STATUS_FLOW for convenience
export { ORDER_STATUS, STATUS_FLOW };

// BASE_URL mindset: future backend endpoints like /restaurants, /restaurants/:id, /orders
export const BASE_URL = process.env.REACT_APP_API_BASE_URL || '';

// Fake API delay
const DELAY = 500;

// Simulate random errors (5% chance)
const shouldFail = () => Math.random() < 0.05;

// Simulate API calls with delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Custom error class for API errors
class ApiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Fake API functions with error handling
export const fetchRestaurants = async () => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch restaurants. Please try again.', 500);
  }

  try {
    // Simulate potential data corruption
    if (!RESTAURANTS || !Array.isArray(RESTAURANTS)) {
      throw new ApiError('Invalid restaurant data received.', 500);
    }

    return RESTAURANTS;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching restaurants.', 500);
  }
};

export const fetchRestaurantById = async (id) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch restaurant details. Please try again.', 500);
  }

  if (!id) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(id));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${id} not found.`, 404);
    }

    return restaurant;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching restaurant.', 500);
  }
};

export const submitReview = async (restaurantId, review) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to submit review. Please try again.', 500);
  }

  // Validate input
  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  if (!review || typeof review !== 'object') {
    throw new ApiError('Review data is required.', 400);
  }

  if (!review.user || !review.text || review.rating == null) {
    throw new ApiError('Review must include user, text, and rating.', 400);
  }

  if (review.rating < 1 || review.rating > 5) {
    throw new ApiError('Rating must be between 1 and 5.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    if (!restaurant.reviews) {
      restaurant.reviews = [];
    }

    // Check for duplicate review
    const existingReview = restaurant.reviews.find(r => r.user === review.user);
    if (existingReview) {
      throw new ApiError('You have already submitted a review for this restaurant.', 409);
    }

    restaurant.reviews.push(review);
    return restaurant.reviews;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while submitting review.', 500);
  }
};

export const fetchOrders = async (userId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch orders. Please try again.', 500);
  }

  if (!userId) {
    throw new ApiError('User ID is required.', 400);
  }

  try {
    // In a real app, this would fetch from server
    // For fake API, return empty or stored orders from isolated storage
    const orders = getOrders(userId);

    // Validate stored data
    if (!Array.isArray(orders)) {
      throw new ApiError('Invalid orders data format.', 500);
    }

    return orders;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof SyntaxError) {
      throw new ApiError('Invalid stored orders data.', 500);
    }
    throw new ApiError('Unexpected error while fetching orders.', 500);
  }
};

export const saveOrder = async (userId, order) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to save order. Please try again.', 500);
  }

  // Validate input
  if (!userId) {
    throw new ApiError('User ID is required.', 400);
  }

  if (!order || typeof order !== 'object') {
    throw new ApiError('Order data is required.', 400);
  }

  if (!order.items || !Array.isArray(order.items) || order.items.length === 0) {
    throw new ApiError('Order must contain at least one item.', 400);
  }

  try {
    const orders = await fetchOrders(userId);
    orders.unshift(order);

    // Validate before saving
    const orderString = JSON.stringify(orders);
    if (orderString.length > 5 * 1024 * 1024) { // 5MB limit
      throw new ApiError('Order storage limit exceeded.', 413);
    }

    saveOrders(userId, orders);
    return orders;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'QuotaExceededError') {
      throw new ApiError('Local storage is full. Please clear some data.', 507);
    }
    throw new ApiError('Unexpected error while saving order.', 500);
  }
};

export const updateOrderStatus = async (userId, orderId, status) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to update order status. Please try again.', 500);
  }

  // Validate input
  if (!userId) {
    throw new ApiError('User ID is required.', 400);
  }

  if (!orderId) {
    throw new ApiError('Order ID is required.', 400);
  }

  if (!status) {
    throw new ApiError('Status is required.', 400);
  }

  const validStatuses = Object.values(ORDER_STATUS);
  if (!validStatuses.includes(status)) {
    throw new ApiError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
  }

  try {
    const orders = await fetchOrders(userId);
    const order = orders.find(o => String(o.id) === String(orderId));

    if (!order) {
      throw new ApiError(`Order with ID ${orderId} not found.`, 404);
    }

    // Validate status transition
    const allowedTransitions = STATUS_FLOW[order.status];
    if (!allowedTransitions || !allowedTransitions.includes(status)) {
      throw new ApiError(`Invalid status transition from "${order.status}" to "${status}".`, 400);
    }

    order.status = status;
    saveOrders(userId, orders);
    return orders;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while updating order status.', 500);
  }
};

export const applyPromoCode = async (code, cartTotal) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to apply promo code. Please try again.', 500);
  }

  if (!code) {
    throw new ApiError('Promo code is required.', 400);
  }

  if (!cartTotal || cartTotal <= 0) {
    throw new ApiError('Invalid cart total.', 400);
  }

  try {
    const promo = PROMO_CODES.find(
      p => p.code.toLowerCase() === code.toLowerCase()
    );

    if (!promo) {
      throw new ApiError('Invalid promo code.', 404);
    }

    // Check expiry
    if (new Date(promo.expiresAt) < new Date()) {
      throw new ApiError('This promo code has expired.', 410);
    }

    // Check minimum order
    if (cartTotal < promo.minOrder) {
      throw new ApiError(
        `Minimum order is ${promo.minOrder} EGP.`,
        400
      );
    }

    let discount = 0;

    if (promo.type === "percent") {
      discount = (cartTotal * promo.value) / 100;
    } else if (promo.type === "fixed") {
      discount = promo.value;
    } else if (promo.type === "delivery") {
      discount = 30; // assume delivery fee = 30
    }

    return {
      success: true,
      code: promo.code,
      type: promo.type,
      discount: Math.min(discount, cartTotal) // avoid negative total
    };

  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while applying promo.', 500);
  }
};


export const applyOffers = async (cart) => {
  await delay(DELAY);

  let discount = 0;
  let appliedOffers = [];

  for (let offer of OFFERS) {

    if (offer.type === "bundle_percent") {

      const hasAllItems = offer.items.every(id =>
        cart.find(item => item.id === id)
      );

      if (hasAllItems) {

        const totalPrice = cart
          .filter(i => offer.items.includes(i.id))
          .reduce((sum, i) => sum + i.price * i.qty, 0);

        const d = (totalPrice * offer.discountPercent) / 100;

        discount += d;
        appliedOffers.push({
          id: offer.id,
          text: `Combo -${offer.discountPercent}%`
        });
      }
    }
  }

  return {
    success: true,
    discount,
    appliedOffers
  };
};

// Owner-specific API functions
export const addMenuItem = async (restaurantId, itemData) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to add menu item. Please try again.', 500);
  }

  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  if (!itemData || typeof itemData !== 'object') {
    throw new ApiError('Item data is required.', 400);
  }

  if (!itemData.name || !itemData.price || !itemData.category) {
    throw new ApiError('Item must include name, price, and category.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    const newItem = {
      id: `item_${restaurantId}_${Date.now()}`,
      name: itemData.name,
      price: parseFloat(itemData.price),
      category: itemData.category,
      desc: itemData.desc || '',
      image: itemData.image || null,
      emoji: itemData.emoji || '🍽️'
    };

    restaurant.items.push(newItem);
    return newItem;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while adding menu item.', 500);
  }
};

export const updateMenuItem = async (restaurantId, itemId, itemData) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to update menu item. Please try again.', 500);
  }

  if (!restaurantId || !itemId) {
    throw new ApiError('Restaurant ID and Item ID are required.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    const itemIndex = restaurant.items.findIndex(item => String(item.id) === String(itemId));

    if (itemIndex === -1) {
      throw new ApiError(`Menu item with ID ${itemId} not found.`, 404);
    }

    const updatedItem = {
      ...restaurant.items[itemIndex],
      ...itemData,
      price: parseFloat(itemData.price)
    };

    restaurant.items[itemIndex] = updatedItem;
    return updatedItem;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while updating menu item.', 500);
  }
};

export const deleteMenuItem = async (restaurantId, itemId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to delete menu item. Please try again.', 500);
  }

  if (!restaurantId || !itemId) {
    throw new ApiError('Restaurant ID and Item ID are required.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    const itemIndex = restaurant.items.findIndex(item => String(item.id) === String(itemId));

    if (itemIndex === -1) {
      throw new ApiError(`Menu item with ID ${itemId} not found.`, 404);
    }

    restaurant.items.splice(itemIndex, 1);
    return { success: true };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while deleting menu item.', 500);
  }
};

export const fetchAllOrders = async () => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch orders. Please try again.', 500);
  }

  try {
    // In a real app, this would fetch all orders from server
    // For fake API, we'll scan localStorage for all order keys
    const allOrders = [];
    
    // Scan localStorage for all keys that start with 'orders_'
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('orders_')) {
        const userEmail = key.replace('orders_', '');
        try {
          const userOrders = getOrders(userEmail) || [];
          allOrders.push(...userOrders.map(order => ({ ...order, customerEmail: userEmail })));
        } catch (error) {
          // Skip users with no orders
        }
      }
    }

    return allOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching orders.', 500);
  }
};

export const updateOrderStatusById = async (orderId, status) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to update order status. Please try again.', 500);
  }

  if (!orderId || !status) {
    throw new ApiError('Order ID and status are required.', 400);
  }

  const validStatuses = Object.values(ORDER_STATUS);
  if (!validStatuses.includes(status)) {
    throw new ApiError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
  }

  try {
    // Find the order across all users by scanning localStorage
    let foundOrder = null;
    let foundUser = null;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('orders_')) {
        const userEmail = key.replace('orders_', '');
        const userOrders = getOrders(userEmail) || [];
        const order = userOrders.find(o => String(o.id) === String(orderId));
        if (order) {
          foundOrder = order;
          foundUser = userEmail;
          break;
        }
      }
    }

    if (!foundOrder) {
      throw new ApiError(`Order with ID ${orderId} not found.`, 404);
    }

    // Validate status transition
    const allowedTransitions = STATUS_FLOW[foundOrder.status];
    if (!allowedTransitions || !allowedTransitions.includes(status)) {
      throw new ApiError(`Invalid status transition from "${foundOrder.status}" to "${status}".`, 400);
    }

    foundOrder.status = status;
    saveOrders(foundUser, getOrders(foundUser));
    return foundOrder;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while updating order status.', 500);
  }
};

export const createOffer = async (restaurantId, offerData) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to create offer. Please try again.', 500);
  }

  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  if (!offerData || typeof offerData !== 'object') {
    throw new ApiError('Offer data is required.', 400);
  }

  if (!offerData.name || !offerData.originalPrice || !offerData.discountedPrice) {
    throw new ApiError('Offer must include name, original price, and discounted price.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    const newOffer = {
      id: `offer_${restaurantId}_${Date.now()}`,
      restaurantId,
      name: offerData.name,
      description: offerData.description || '',
      originalPrice: parseFloat(offerData.originalPrice),
      discountedPrice: parseFloat(offerData.discountedPrice),
      items: offerData.items || [],
      options: offerData.options || null,
      image: offerData.image || null
    };

    // Add to OFFERS data
    if (!OFFERS[restaurantId]) {
      OFFERS[restaurantId] = [];
    }
    OFFERS[restaurantId].push(newOffer);

    return newOffer;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while creating offer.', 500);
  }
};

export const updateOffer = async (restaurantId, offerId, offerData) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to update offer. Please try again.', 500);
  }

  if (!restaurantId || !offerId) {
    throw new ApiError('Restaurant ID and Offer ID are required.', 400);
  }

  try {
    if (!OFFERS[restaurantId]) {
      throw new ApiError(`No offers found for restaurant ${restaurantId}.`, 404);
    }

    const offerIndex = OFFERS[restaurantId].findIndex(offer => String(offer.id) === String(offerId));

    if (offerIndex === -1) {
      throw new ApiError(`Offer with ID ${offerId} not found.`, 404);
    }

    const updatedOffer = {
      ...OFFERS[restaurantId][offerIndex],
      ...offerData,
      originalPrice: parseFloat(offerData.originalPrice),
      discountedPrice: parseFloat(offerData.discountedPrice)
    };

    OFFERS[restaurantId][offerIndex] = updatedOffer;
    return updatedOffer;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while updating offer.', 500);
  }
};

export const deleteOffer = async (restaurantId, offerId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to delete offer. Please try again.', 500);
  }

  if (!restaurantId || !offerId) {
    throw new ApiError('Restaurant ID and Offer ID are required.', 400);
  }

  try {
    if (!OFFERS[restaurantId]) {
      throw new ApiError(`No offers found for restaurant ${restaurantId}.`, 404);
    }

    const offerIndex = OFFERS[restaurantId].findIndex(offer => String(offer.id) === String(offerId));

    if (offerIndex === -1) {
      throw new ApiError(`Offer with ID ${offerId} not found.`, 404);
    }

    OFFERS[restaurantId].splice(offerIndex, 1);
    return { success: true };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while deleting offer.', 500);
  }
};

export const getMonthlyReport = async (restaurantId, year, month) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to generate report. Please try again.', 500);
  }

  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  try {
    const allOrders = await fetchAllOrders();
    const restaurantOrders = allOrders.filter(order =>
      order.restaurantId === restaurantId &&
      order.status !== ORDER_STATUS.Cancelled
    );

    // Filter by month/year
    const filteredOrders = restaurantOrders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate.getFullYear() === year && orderDate.getMonth() === month - 1;
    });

    const totalRevenue = filteredOrders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = filteredOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Category breakdown
    const categoryStats = {};
    filteredOrders.forEach(order => {
      order.items.forEach(item => {
        if (!categoryStats[item.category]) {
          categoryStats[item.category] = { count: 0, revenue: 0 };
        }
        categoryStats[item.category].count += item.qty || 1;
        categoryStats[item.category].revenue += item.price * (item.qty || 1);
      });
    });

    return {
      period: `${year}-${month.toString().padStart(2, '0')}`,
      totalRevenue,
      totalOrders,
      averageOrderValue,
      categoryStats,
      orders: filteredOrders
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while generating report.', 500);
  }
};

// Rider-specific API functions
export const getAvailableDeliveries = async () => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch available deliveries. Please try again.', 500);
  }

  try {
    const allOrders = await fetchAllOrders();
    // Orders ready for delivery (confirmed or prepared status)
    const availableDeliveries = allOrders.filter(order =>
      [ORDER_STATUS.Confirmed, ORDER_STATUS.Prepared].includes(order.status) &&
      !order.riderId // Not assigned to any rider yet
    );

    return availableDeliveries;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching available deliveries.', 500);
  }
};

export const acceptDelivery = async (riderId, orderId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to accept delivery. Please try again.', 500);
  }

  if (!riderId || !orderId) {
    throw new ApiError('Rider ID and Order ID are required.', 400);
  }

  try {
    const allOrders = await fetchAllOrders();
    const order = allOrders.find(o => String(o.id) === String(orderId));

    if (!order) {
      throw new ApiError(`Order with ID ${orderId} not found.`, 404);
    }

    if (order.riderId) {
      throw new ApiError('This delivery has already been assigned to another rider.', 409);
    }

    if (![ORDER_STATUS.Confirmed, ORDER_STATUS.Prepared].includes(order.status)) {
      throw new ApiError('This order is not ready for delivery.', 400);
    }

    // Assign rider and update status
    order.riderId = riderId;
    order.status = ORDER_STATUS.OnTheWay;
    order.acceptedAt = new Date().toISOString();

    // Save the updated order by scanning localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('orders_')) {
        const userEmail = key.replace('orders_', '');
        const userOrders = getOrders(userEmail) || [];
        const orderIndex = userOrders.findIndex(o => String(o.id) === String(orderId));
        if (orderIndex !== -1) {
          userOrders[orderIndex] = order;
          saveOrders(userEmail, userOrders);
          break;
        }
      }
    }

    return order;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while accepting delivery.', 500);
  }
};

export const updateDeliveryStatus = async (riderId, orderId, status) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to update delivery status. Please try again.', 500);
  }

  if (!riderId || !orderId || !status) {
    throw new ApiError('Rider ID, Order ID, and status are required.', 400);
  }

  const validStatuses = [ORDER_STATUS.OnTheWay, ORDER_STATUS.Delivered];
  if (!validStatuses.includes(status)) {
    throw new ApiError(`Invalid status. Must be one of: ${validStatuses.join(', ')}`, 400);
  }

  try {
    const allOrders = await fetchAllOrders();
    const order = allOrders.find(o => String(o.id) === String(orderId));

    if (!order) {
      throw new ApiError(`Order with ID ${orderId} not found.`, 404);
    }

    if (order.riderId !== riderId) {
      throw new ApiError('You are not assigned to this delivery.', 403);
    }

    if (status === ORDER_STATUS.Delivered) {
      order.deliveredAt = new Date().toISOString();
    }

    order.status = status;

    // Save the updated order by scanning localStorage
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('orders_')) {
        const userEmail = key.replace('orders_', '');
        const userOrders = getOrders(userEmail) || [];
        const orderIndex = userOrders.findIndex(o => String(o.id) === String(orderId));
        if (orderIndex !== -1) {
          userOrders[orderIndex] = order;
          saveOrders(userEmail, userOrders);
          break;
        }
      }
    }

    return order;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while updating delivery status.', 500);
  }
};

export const getRiderDeliveries = async (riderId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch rider deliveries. Please try again.', 500);
  }

  if (!riderId) {
    throw new ApiError('Rider ID is required.', 400);
  }

  try {
    const allOrders = await fetchAllOrders();
    const riderDeliveries = allOrders.filter(order => order.riderId === riderId);

    // Add mock customer details and ratings
    const deliveriesWithDetails = riderDeliveries.map(order => ({
      ...order,
      customerDetails: {
        name: order.customerEmail.split('@')[0],
        phone: '+20' + Math.floor(Math.random() * 1000000000).toString().padStart(10, '0'),
        address: '123 Customer Street, Cairo, Egypt',
        coordinates: {
          lat: 30.0444 + (Math.random() - 0.5) * 0.1,
          lng: 31.2357 + (Math.random() - 0.5) * 0.1
        }
      },
      rating: order.status === ORDER_STATUS.Delivered ? Math.floor(Math.random() * 2) + 4 : null, // 4-5 stars for delivered orders
      review: order.status === ORDER_STATUS.Delivered ? 'Great delivery service!' : null
    }));

    return deliveriesWithDetails.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching rider deliveries.', 500);
  }
};

export const getRiderStats = async (riderId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch rider stats. Please try again.', 500);
  }

  if (!riderId) {
    throw new ApiError('Rider ID is required.', 400);
  }

  try {
    const deliveries = await getRiderDeliveries(riderId);
    const deliveredOrders = deliveries.filter(d => d.status === ORDER_STATUS.Delivered);
    const activeDeliveries = deliveries.filter(d => d.status === ORDER_STATUS.OnTheWay);

    const totalDeliveries = deliveries.length;
    const completedDeliveries = deliveredOrders.length;
    const averageRating = deliveredOrders.length > 0
      ? deliveredOrders.reduce((sum, d) => sum + (d.rating || 0), 0) / deliveredOrders.length
      : 0;

    const todayDeliveries = deliveries.filter(d => {
      const orderDate = new Date(d.createdAt);
      const today = new Date();
      return orderDate.toDateString() === today.toDateString();
    });

    const todayEarnings = deliveredOrders
      .filter(d => {
        const deliveredDate = new Date(d.deliveredAt);
        const today = new Date();
        return deliveredDate.toDateString() === today.toDateString();
      })
      .reduce((sum, d) => sum + 25, 0); // Assume 25 EGP per delivery

    return {
      totalDeliveries,
      completedDeliveries,
      activeDeliveries: activeDeliveries.length,
      averageRating: averageRating.toFixed(1),
      todayDeliveries: todayDeliveries.length,
      todayEarnings,
      completionRate: totalDeliveries > 0 ? ((completedDeliveries / totalDeliveries) * 100).toFixed(1) : 0
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching rider stats.', 500);
  }
};

// Rating API functions
export const submitRating = async (ratingData) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to submit rating. Please try again.', 500);
  }

  // Validate input
  if (!ratingData) {
    throw new ApiError('Rating data is required.', 400);
  }

  if (!ratingData.userId || !ratingData.orderId || !ratingData.restaurantId) {
    throw new ApiError('User ID, Order ID, and Restaurant ID are required.', 400);
  }

  if (ratingData.rating == null || ratingData.rating < 1 || ratingData.rating > 5) {
    throw new ApiError('Rating must be between 1 and 5.', 400);
  }

  if (!ratingData.type || !['food', 'delivery'].includes(ratingData.type)) {
    throw new ApiError('Rating type must be either "food" or "delivery".', 400);
  }

  try {
    // Get user's existing ratings
    const userRatings = getRatings(ratingData.userId);

    // Check for duplicate rating on same order and type
    const existingRating = userRatings.find(r => 
      r.orderId === ratingData.orderId && r.type === ratingData.type
    );

    if (existingRating) {
      throw new ApiError('You have already rated this order.', 409);
    }

    // Add rating to user's ratings
    userRatings.push(ratingData);
    saveRatings(ratingData.userId, userRatings);

    // Add to global ratings (for restaurant/delivery visibility)
    const allRatings = getAllRatings();
    allRatings.push(ratingData);
    saveAllRatings(allRatings);

    // Update restaurant rating if it's a food rating
    if (ratingData.type === 'food') {
      const restaurant = RESTAURANTS.find(r => String(r.id) === String(ratingData.restaurantId));
      if (restaurant) {
        // Recalculate average rating
        const restaurantRatings = allRatings.filter(r => 
          r.restaurantId === ratingData.restaurantId && r.type === 'food'
        );
        if (restaurantRatings.length > 0) {
          const avgRating = restaurantRatings.reduce((sum, r) => sum + r.rating, 0) / restaurantRatings.length;
          restaurant.rating = Math.round(avgRating * 10) / 10;
        }
      }
    }

    return ratingData;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while submitting rating.', 500);
  }
};

// Restaurant-Owner management API functions
export const assignOwnerToRestaurant = async (restaurantId, ownerEmail) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to assign owner to restaurant. Please try again.', 500);
  }

  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  if (!ownerEmail) {
    throw new ApiError('Owner email is required.', 400);
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(ownerEmail)) {
    throw new ApiError('Invalid email format.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    // Update the restaurant's ownerEmail field
    restaurant.ownerEmail = ownerEmail;
    
    // Also update the mapping in storage
    assignOwnerToRestaurantStorage(restaurantId, ownerEmail);

    return { success: true, restaurantId, ownerEmail };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while assigning owner to restaurant.', 500);
  }
};

export const removeOwnerFromRestaurant = async (restaurantId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to remove owner from restaurant. Please try again.', 500);
  }

  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    const previousOwner = restaurant.ownerEmail;
    restaurant.ownerEmail = "";
    
    // Also remove from storage mapping
    removeOwnerFromRestaurantStorage(restaurantId);

    return { success: true, restaurantId, previousOwner };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while removing owner from restaurant.', 500);
  }
};

export const getRestaurantOwner = async (restaurantId) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch restaurant owner. Please try again.', 500);
  }

  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  try {
    const restaurant = RESTAURANTS.find(r => String(r.id) === String(restaurantId));

    if (!restaurant) {
      throw new ApiError(`Restaurant with ID ${restaurantId} not found.`, 404);
    }

    return { restaurantId, ownerEmail: restaurant.ownerEmail || null };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching restaurant owner.', 500);
  }
};

export const getOwnerRestaurants = async (ownerEmail) => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch owner restaurants. Please try again.', 500);
  }

  if (!ownerEmail) {
    throw new ApiError('Owner email is required.', 400);
  }

  try {
    const restaurantIds = getRestaurantsByOwner(ownerEmail);
    const restaurants = RESTAURANTS.filter(r => restaurantIds.includes(r.id));
    return restaurants;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching owner restaurants.', 500);
  }
};

export const getRestaurantsWithOwners = async () => {
  await delay(DELAY);

  if (shouldFail()) {
    throw new ApiError('Failed to fetch restaurants with owners. Please try again.', 500);
  }

  try {
    const mappings = getRestaurantOwnerMappings();
    return RESTAURANTS.map(r => ({
      ...r,
      ownerEmail: r.ownerEmail || mappings[r.id] || ""
    }));
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching restaurants with owners.', 500);
  }
};

export const getUserRatings = (userId) => {
  if (!userId) return [];

  try {
    const ratings = getRatings(userId);
    return Array.isArray(ratings) ? ratings : [];
  } catch {
    return [];
  }
};

export const getRestaurantRatings = async (restaurantId) => {
  await delay(DELAY);

  if (!restaurantId) {
    throw new ApiError('Restaurant ID is required.', 400);
  }

  try {
    const allRatings = getAllRatings();
    const foodRatings = allRatings.filter(r => 
      r.restaurantId === restaurantId && r.type === 'food'
    );
    const deliveryRatings = allRatings.filter(r => 
      r.restaurantId === restaurantId && r.type === 'delivery'
    );

    return {
      food: foodRatings,
      delivery: deliveryRatings,
      foodAverage: foodRatings.length > 0 
        ? (foodRatings.reduce((sum, r) => sum + r.rating, 0) / foodRatings.length).toFixed(1)
        : null,
      deliveryAverage: deliveryRatings.length > 0
        ? (deliveryRatings.reduce((sum, r) => sum + r.rating, 0) / deliveryRatings.length).toFixed(1)
        : null
    };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while fetching restaurant ratings.', 500);
  }
};

export const hasUserOrderedFromRestaurant = async (userId, restaurantId) => {
  await delay(DELAY);

  if (!userId || !restaurantId) {
    throw new ApiError('User ID and Restaurant ID are required.', 400);
  }

  try {
    const orders = getOrders(userId);
    const hasOrder = orders.some(o => 
      o.restaurantId === restaurantId && 
      o.status === ORDER_STATUS.Delivered
    );

    return hasOrder;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while checking order history.', 500);
  }
};

export const hasUserRatedOrder = async (userId, orderId, type) => {
  await delay(DELAY);

  if (!userId || !orderId || !type) {
    throw new ApiError('User ID, Order ID, and rating type are required.', 400);
  }

  try {
    const ratings = getRatings(userId);
    const hasRated = ratings.some(r => 
      r.orderId === orderId && r.type === type
    );

    return hasRated;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Unexpected error while checking rating status.', 500);
  }
};
