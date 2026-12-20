
import { useParams } from "react-router-dom";
import { useApp } from '../context/AppContext'
import { useState } from "react";
import  Badge   from '../components/Badge.jsx'
import  Btn  from '../components/Button'
import { RESTAURANTS } from '../data/restaurants'
import { useNavigate } from "react-router-dom";

 export default function Menu() {
  const { id } = useParams();
  const { addToCart, cart } = useApp();
  const navigate = useNavigate();

  const restaurant = RESTAURANTS.find(r => r.id === Number(id));
  const [activeCategory, setActiveCategory] = useState("All");
  if (!restaurant) return <div>Restaurant not found</div>;

  const categories = ["All", ...new Set(restaurant.items.map(i => i.category))];
  const filtered = restaurant.items.filter(i => activeCategory === "All" || i.category === activeCategory);
  const cartItems = cart.reduce((acc, c) => ({ ...acc, [c.id]: c.qty }), {});
 
  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
      {/* Back + header */}
      <div style={{ animation: "fadeUp 0.4s ease" }}>
        <button onClick={() => navigate("/")} style={{
          background: "none", border: "none", color: "var(--amber)", cursor: "pointer",
          fontFamily: "'DM Sans', sans-serif", fontSize: 14, marginBottom: 20, padding: 0, display: "flex", alignItems: "center", gap: 6,
        }}>← Back to Restaurants</button>

        <div style={{
          position: "relative", overflow: "hidden", minHeight: 240,
          borderRadius: "var(--radius-lg)", padding: "32px 36px", marginBottom: 36,
          border: "1px solid var(--border)", display: "flex", alignItems: "flex-end",
          background: restaurant.coverColor,
        }}>
          <img src={restaurant.image} alt={restaurant.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 65%" }} />
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, rgba(10,8,6,0.88) 0%, rgba(10,8,6,0.55) 55%, rgba(10,8,6,0.15) 100%)" }} />
          <div style={{ position: "relative", zIndex: 1, maxWidth: 560 }}>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 36, fontWeight: 900, marginBottom: 8 }}>{restaurant.name}</h1>
            <div style={{ display: "flex", gap: 16, fontSize: 14, color: "var(--text2)", flexWrap: "wrap" }}>
              <span>⭐ {restaurant.rating}</span>
              <span>⏱️ {restaurant.deliveryTime} min</span>
              <span>🍽️ {restaurant.cuisine}</span>
              <span>💳 Min {restaurant.minOrder} EGP</span>
            </div>
            <p style={{ marginTop: 10, color: "var(--text2)", fontSize: 14 }}>{restaurant.description}</p>
          </div>
        </div>
      </div>

      {/* Category filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 32, flexWrap: "wrap" }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)} style={{
            padding: "8px 18px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
            background: activeCategory === cat ? "var(--amber)" : "var(--bg2)",
            color: activeCategory === cat ? "#1a1200" : "var(--text2)",
            border: activeCategory === cat ? "1px solid var(--amber)" : "1px solid var(--border)",
          }}>{cat}</button>
        ))}
      </div>

      {/* Items */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(320px, 100%), 1fr))", gap: 16 }}>
        {filtered.map((item, i) => (
          <MenuItem key={item.id} item={item} qtyInCart={cartItems[item.id] || 0}
            onAdd={() => addToCart(restaurant.id, item)}
            delay={i * 0.05}
          />
        ))}
      </div>
    </div>
  );
}

function MenuItem({ item, qtyInCart, onAdd, delay }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} style={{
      background: "var(--bg2)", border: `1px solid ${hovered ? "var(--amber)" : "var(--border)"}`,
      borderRadius: "var(--radius)", padding: "18px 20px",
      display: "flex", gap: 14, alignItems: "flex-start",
      transition: "all 0.2s", animation: `fadeUp 0.4s ${delay}s ease both`,
    }}>
      <span style={{ fontSize: 40, lineHeight: 1 }}>{item.Image ? (
  <img
    src={item.Image}
    alt={item.name}
    style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 8 }}
  />
) : (
  <span style={{ fontSize: 40 }}>{item.emoji}</span>
)}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
          <h4 style={{ fontSize: 15, fontWeight: 600, lineHeight: 1.3 }}>{item.name}</h4>
          <span style={{ color: "var(--amber)", fontWeight: 700, fontSize: 15, whiteSpace: "nowrap", marginLeft: 8 }}>{item.price} EGP</span>
        </div>
        <p style={{ fontSize: 13, color: "var(--text3)", marginBottom: 12, lineHeight: 1.5 }}>{item.desc}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Badge color="var(--text3)" style={{ fontSize: 10 }}>{item.category}</Badge>
          <Btn size="sm" onClick={onAdd} style={{ padding: "6px 14px", fontSize: 13 }}>
            {qtyInCart > 0 ? `+1 (${qtyInCart})` : "+ Add"}
          </Btn>
        </div>
      </div>
    </div>
  );
}
