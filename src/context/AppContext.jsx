// context/AppContext.jsx
import { createContext, useContext, useState, useRef, useEffect } from 'react'
import { STATUS_FLOW } from '../data/restaurants'
import { useNavigate } from "react-router-dom";
import { fetchOrders, saveOrder, updateOrderStatus } from '../utils/fakeApi'

const AppCtx = createContext()

export function AppProvider({ children }) { 
  const [user, setUser]       = useState(null);
  const [role, setRole]       = useState("customer");
  const [orders, setOrders]   = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [toast, setToast]     = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const [page, setPage] = useState("home");
  const toastTimer = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      loadOrders();
    } else {
      setOrders([]);
    }
  }, [user]);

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

  const loadOrders = async () => {
    if (!user) return;
    try {
      const userOrders = await fetchOrders(user.email);
      setOrders(userOrders);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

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
      const updatedOrders = await saveOrder(user.email, order);
      setOrders(updatedOrders);
      setActiveOrder(order);
      // Cart is cleared in Checkout component after successful order placement
      navigate(`/tracking/${order.id}`);
      showToast("Order placed! 🎉 Tracking live.");

      // Simulate status progression
      let idx = 0;
      const interval = setInterval(async () => {
        idx++;
        if (idx >= STATUS_FLOW.length) { clearInterval(interval); return; }
        try {
          const updated = await updateOrderStatus(user.email, order.id, STATUS_FLOW[idx]);
          setOrders(updated);
          setActiveOrder(prev => prev && prev.id === order.id
            ? { ...prev, status: STATUS_FLOW[idx], statusIndex: idx } : prev
          );
        } catch (error) {
          console.error('Failed to update order status:', error);
          // Don't show toast for status update failures to avoid spam
        }
      }, 5000);
    } catch (error) {
      console.error('Failed to place order:', error);
      const message = error.message || 'Failed to place order. Please try again.';
      showToast(message, "error");
      throw error;
    }
  };

  return (
    <AppCtx.Provider value={{
      user, role, orders, favorites, toast, selectedRestaurant, activeOrder, page,
      setSelectedRestaurant, setActiveOrder, setPage,
      login, logout, placeOrder, showToast, toggleFavorite, isFavorite
    }}>
      {children}
    </AppCtx.Provider>
  ); }

export const useApp = () => useContext(AppCtx)