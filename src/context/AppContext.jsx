// context/AppContext.jsx
import { createContext, useContext, useState, useRef } from 'react'
import { RESTAURANTS, STATUS_FLOW } from '../data/restaurants'
import { useNavigate } from "react-router-dom";

const AppCtx = createContext()

export function AppProvider({ children }) { 
  const [user, setUser]       = useState(null);
  const [role, setRole]       = useState("customer");
  const [cart, setCart]       = useState([]);
  const [orders, setOrders]   = useState([]);
  const [toast, setToast]     = useState(null);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [activeOrder, setActiveOrder] = useState(null);
  const toastTimer = useRef(null);
  const navigate = useNavigate();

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
    setUser(null); setCart([]); setRole("customer");
    navigate("/"); showToast("Logged out successfully");
  };

  const addToCart = (restaurantId, item) => {
    const rest = RESTAURANTS.find(r => r.id === restaurantId);
    if (cart.length > 0 && cart[0].restaurantId !== restaurantId) {
      if (!window.confirm("Replace your current cart from another restaurant?")) return;
      setCart([]);
    }
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, restaurantId, restaurantName: rest.name, qty: 1 }];
    });
    showToast(`${item.name} added to cart 🛒`);
  };

  const removeFromCart = (itemId) => setCart(prev => prev.filter(c => c.id !== itemId));
  const updateQty = (itemId, delta) => setCart(prev =>
    prev.map(c => c.id === itemId ? { ...c, qty: Math.max(1, c.qty + delta) } : c)
  );

  const cartTotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const cartCount = cart.reduce((s, c) => s + c.qty, 0);

  const placeOrder = () => {
    if (!user) { navigate("/auth"); return; }
    if (cart.length === 0) return;
    const order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      items: [...cart],
      total: cartTotal,
      restaurantName: cart[0].restaurantName,
      restaurantId: cart[0].restaurantId,
      status: "Placed",
      statusIndex: 0,
      placedAt: new Date().toLocaleTimeString(),
    };
    setOrders(prev => [order, ...prev]);
    setActiveOrder(order);
    setCart([]);
    navigate(`/tracking/${order.id}`);
    showToast("Order placed! 🎉 Tracking live.");

    // Simulate status progression
    let idx = 0;
    const interval = setInterval(() => {
      idx++;
      if (idx >= STATUS_FLOW.length) { clearInterval(interval); return; }
      setOrders(prev => prev.map(o =>
        o.id === order.id ? { ...o, status: STATUS_FLOW[idx], statusIndex: idx } : o
      ));
      setActiveOrder(prev => prev && prev.id === order.id
        ? { ...prev, status: STATUS_FLOW[idx], statusIndex: idx } : prev
      );
    }, 5000);
  };

  return (
    <AppCtx.Provider value={{
      user, role, cart, orders, toast,  selectedRestaurant, activeOrder,
       setSelectedRestaurant, setActiveOrder,
      login, logout, addToCart, removeFromCart, updateQty,
      cartTotal, cartCount, placeOrder, showToast
    }}>
      {children}
    </AppCtx.Provider>
  ); }

export const useApp = () => useContext(AppCtx)