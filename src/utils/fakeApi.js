import { RESTAURANTS } from '../data/restaurants'

// Fake API delay
const DELAY = 500;

// Simulate API calls with delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Fake API functions
export const fetchRestaurants = async () => {
  await delay(DELAY);
  return RESTAURANTS;
};

export const fetchRestaurantById = async (id) => {
  await delay(DELAY);
  return RESTAURANTS.find(r => r.id === Number(id));
};

export const submitReview = async (restaurantId, review) => {
  await delay(DELAY);
  const restaurant = RESTAURANTS.find(r => r.id === Number(restaurantId));
  if (!restaurant) throw new Error('Restaurant not found');
  if (!restaurant.reviews) restaurant.reviews = [];
  restaurant.reviews.push(review);
  return restaurant.reviews;
};

export const fetchOrders = async (userId) => {
  await delay(DELAY);
  // In a real app, this would fetch from server
  // For fake API, return empty or stored in localStorage
  const stored = localStorage.getItem(`orders_${userId}`);
  return stored ? JSON.parse(stored) : [];
};

export const saveOrder = async (userId, order) => {
  await delay(DELAY);
  const orders = await fetchOrders(userId);
  orders.unshift(order);
  localStorage.setItem(`orders_${userId}`, JSON.stringify(orders));
  return orders;
};

export const updateOrderStatus = async (userId, orderId, status) => {
  await delay(DELAY);
  const orders = await fetchOrders(userId);
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    localStorage.setItem(`orders_${userId}`, JSON.stringify(orders));
  }
  return orders;
};