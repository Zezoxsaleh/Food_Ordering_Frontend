// context/AppContext.jsx
import { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react'
import { STATUS_FLOW } from '../data/restaurants'
import { useNavigate } from "react-router-dom";
import { getOrders, createOrder, updateOrderStatus } from '../api/orders'
import { applyPromoCode, applyOffers } from '../utils/fakeApi'

const AppCtx = createContext()

export function AppProvider({ children }) { 
  const [user, setUser]       = useState(null);
  const [error, setError]     = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [offersDiscount, setOffersDiscount] = useState(0);
  const [appliedOffers, setAppliedOffers] = useState([]); 
  const [cartTotal, setCartTotal] = useState(0);
  const [role, setRole]       = useState("customer");
  const [orders, setOrders]   = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [toast, setToast]     = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [page, setPage] = useState("home");
  const toastTimer = useRef(null);
  const navigate = useNavigate();

  const loadOrders = useCallback(async () => {
    if (!user) return;
    try {
      const userOrders = await getOrders(user.email);
      setOrders(userOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [loadOrders, user]);

  useEffect(() => {
    // Load favorites from localStorage
    const savedFavorites = localStorage.getItem('food-ordering-favorites');
    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites));
      } catch (error) {
        console.error('Failed to load favorites:', error);
        setFavorites([]); 
      }
    }
  }, []);

  const toggleFavorite = (restaurantId) => {
    setFavorites(prev => {
      const isFavorite = prev.includes(restaurantId);
      const newFavorites = isFavorite
        ? prev.filter(id => id !== restaurantId)
        : [...prev, restaurantId];
      
      // Save to localStorage
      localStorage.setItem('food-ordering-favorites', JSON.stringify(newFavorites));
      return newFavorites;
    });
  };

  const isFavorite = (restaurantId) => {
    return favorites.includes(restaurantId);
  };

  const showToast = (msg, type = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ msg, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  const login = (email, password, selectedRole) => {
    if (!email || !password) return false;
    setUser({ email, name: email.split("@")[0], role: selectedRole });
    setRole(selectedRole);
    showToast(`Welcome back! 👋`);
    navigate("/");
    return true;
  };

  const logout = () => {
    setUser(null); setRole("customer");
    navigate("/"); showToast("Logged out successfully");
  };

  const placeOrder = async (cart, cartTotal, customerInfo = {}) => {
    if (!user) { navigate("/auth"); return; }
    if (cart.length === 0) return;
    const order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      items: [...cart],
      total: cartTotal,
      restaurantName: cart[0].restaurantName,
      restaurantId: cart[0].restaurantId,
      status: "placed",
      statusIndex: 0,
      placedAt: new Date().toLocaleTimeString(),
      customerInfo,
    };
    try {
      const updatedOrders = await createOrder(user.email, order);
      setOrders(updatedOrders);
      setActiveOrder(order);
      // Cart is cleared in Checkout component after successful order placement
      navigate(`/tracking/${order.id}`);
      showToast("Order placed! 🎉 Tracking live.");
    } catch (error) {
      console.error('Failed to place order:', error);
      const message = error.message || 'Failed to place order. Please try again.';
      showToast(message, "error");
      throw error;
    }
  };

  const applyPromo = async (cartTotal) => {
    setError("");

    try {
      const data = await applyPromoCode(promoCode, cartTotal);
      setDiscount(data.discount);
      showToast("Promo applied 🎉");
    } catch (err) {
      setError(err.message || 'Failed to apply promo code.');
      setDiscount(0);
      throw err;
    }
  };

  const clearPromo = () => {
    setPromoCode("");
    setDiscount(0);
    setError("");
  };


  const applyAllOffers = async (cart) => {
  const data = await applyOffers(cart);

  setOffersDiscount(data.discount);
  setAppliedOffers(data.appliedOffers);
};

  const updateOrderStatusByUser = async (orderId, newStatus) => {
    if (!user) throw new Error("User not authenticated");
    
    try {
      const updated = await updateOrderStatus(orderId, newStatus);
      setOrders(updated);
      setActiveOrder(prev => {
        if (prev && prev.id === orderId) {
          const newIndex = STATUS_FLOW.indexOf(newStatus);
          return { ...prev, status: newStatus, statusIndex: newIndex };
        }
        return prev;
      });
      return updated;
    } catch (error) {
      console.error('Failed to update order status:', error);
      throw error;
    }
  };

  return (
    <AppCtx.Provider value={{
      user, role, orders, favorites, toast, selectedRestaurant, activeOrder, page,
      offersDiscount, appliedOffers, promoCode, setPromoCode, discount, cartTotal, setCartTotal, promoError: error,
      setSelectedRestaurant, setActiveOrder, setPage,
      login, logout, placeOrder, showToast, toggleFavorite, isFavorite, applyPromo, clearPromo, applyAllOffers, updateOrderStatus: updateOrderStatusByUser
    }}>
      {children}
    </AppCtx.Provider>
  ); }

export const useApp = () => useContext(AppCtx)