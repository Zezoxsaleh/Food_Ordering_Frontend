
import { useApp } from '../context/AppContext'
import { useState, useEffect } from "react";
import { RESTAURANTS } from '../data/restaurants'
import { useNavigate } from "react-router-dom";
import { fetchRestaurants } from '../utils/fakeApi'


export default function Home() {
      const navigate = useNavigate();
      const { setPage, setSelectedRestaurant } = useApp();
      const [search, setSearch] = useState("");
      const [filter, setFilter] = useState("All");
      const [restaurants, setRestaurants] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState(null);
    
      useEffect(() => {
        const loadRestaurants = async () => {
          try {
            const data = await fetchRestaurants();
            setRestaurants(data);
          } catch (error) {
            console.error('Failed to load restaurants:', error);
            setError('Failed to load restaurants. Please refresh the page.');
          } finally {
            setLoading(false);
          }
        };
        loadRestaurants();
      }, []);
    
      const cuisines = ["All", ...new Set(restaurants.map(r => r.cuisine))];
      const filtered = restaurants.filter(r =>
        r.name.toLowerCase().includes(search.toLowerCase()) &&
        (filter === "All" || r.cuisine === filter)
      );
    
      return (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
          {/* Hero */}
          <div style={{ textAlign: "center", marginBottom: 56, animation: "fadeUp 0.6s ease" }}>
            <p style={{ color: "var(--amber)", fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: "0.15em", marginBottom: 12, textTransform: "uppercase" }}>
              Order in Cairo
            </p>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(42px, 6vw, 72px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 16 }}>
              Great food,<br /><em style={{ color: "var(--amber)" }}>delivered fast.</em>
            </h1>
            <p style={{ color: "var(--text2)", fontSize: 17, maxWidth: 480, margin: "0 auto" }}>
              Browse top restaurants and get fresh meals to your door.
            </p>
          </div>
    
          {/* Search + Filter */}
          <div style={{ display: "flex", gap: 12, marginBottom: 40, flexWrap: "wrap", animation: "fadeUp 0.7s ease" }}>
            <div style={{ flex: 1, minWidth: 240, position: "relative" }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "var(--text3)" }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search restaurants..."
                style={{
                  width: "100%", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
                  color: "var(--text)", padding: "14px 16px 14px 42px", fontSize: 15, fontFamily: "'DM Sans', sans-serif",
                  outline: "none", transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "var(--amber)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              />
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              {cuisines.map(c => (
                <button key={c} onClick={() => setFilter(c)} style={{
                  padding: "10px 16px", borderRadius: 8, fontSize: 14, fontWeight: 500, cursor: "pointer",
                  fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s",
                  background: filter === c ? "var(--amber)" : "var(--bg2)",
                  color: filter === c ? "#1a1200" : "var(--text2)",
                  border: filter === c ? "1px solid var(--amber)" : "1px solid var(--border)",
                }}>{c}</button>
              ))}
            </div>
          </div>
    
          {/* Stats bar */}
          <div style={{
            display: "flex", gap: 24, marginBottom: 40, padding: "16px 24px",
            background: "var(--bg2)", borderRadius: "var(--radius)", border: "1px solid var(--border)",
            animation: "fadeUp 0.8s ease",
          }}>
            {[
              { label: "Restaurants", value: restaurants.length },
              { label: "Open now", value: restaurants.filter(r => r.isOpen).length },
              { label: "Avg delivery", value: "28 min" },
              { label: "Happy customers", value: "12K+" },
            ].map(s => (
              <div key={s.label} style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: "var(--amber)" }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Restaurant grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 24 }}>
            {error ? (
              <div style={{
                gridColumn: "1 / -1",
                textAlign: "center",
                padding: "40px",
                background: "var(--bg2)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)"
              }}>
                <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
                <h3 style={{ color: "var(--red)", marginBottom: 12 }}>Error Loading Restaurants</h3>
                <p style={{ color: "var(--text2)", marginBottom: 20 }}>{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  style={{
                    padding: "8px 16px",
                    background: "var(--primary)",
                    color: "white",
                    border: "none",
                    borderRadius: "var(--radius)",
                    cursor: "pointer"
                  }}
                >
                  Refresh Page
                </button>
              </div>
            ) : loading ? (
              <div style={{ textAlign: "center", padding: "40px" }}>Loading restaurants...</div>
            ) : (
              filtered.map((r, i) => (
                <RestaurantCard key={r.id} restaurant={r} delay={i * 0.08}
                  onClick={() => navigate(`/menu/${r.id}`)}
                />
              ))
            )}
          </div>
        </div>
      );
    }


     function RestaurantCard({ restaurant: r, onClick, delay }) {
        const { toggleFavorite, isFavorite } = useApp();
        const [hovered, setHovered] = useState(false);
        return (
          <div onClick={onClick}
            onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
            style={{
              background: "var(--bg2)", border: `1px solid ${hovered ? "var(--amber)" : "var(--border)"}`,
              borderRadius: "var(--radius-lg)", overflow: "hidden", cursor: r.isOpen ? "pointer" : "not-allowed",
              transition: "all 0.3s ease", transform: hovered && r.isOpen ? "translateY(-4px)" : "none",
              boxShadow: hovered && r.isOpen ? "var(--shadow-amber)" : "none",
              opacity: r.isOpen ? 1 : 0.6, animation: `fadeUp 0.5s ${delay}s ease both`,
              position: "relative",
            }}>
            {/* Favorite button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(r.id);
              }}
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                background: "rgba(0,0,0,0.6)",
                border: "none",
                borderRadius: "50%",
                width: 32,
                height: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                zIndex: 2,
                transition: "all 0.2s ease",
                transform: isFavorite(r.id) ? "scale(1.1)" : "scale(1)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "rgba(0,0,0,0.8)";
                e.currentTarget.style.transform = isFavorite(r.id) ? "scale(1.2)" : "scale(1.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(0,0,0,0.6)";
                e.currentTarget.style.transform = isFavorite(r.id) ? "scale(1.1)" : "scale(1)";
              }}
            >
              <span style={{
                fontSize: 16,
                color: isFavorite(r.id) ? "#ff4757" : "var(--text3)",
                transition: "color 0.2s ease",
                filter: isFavorite(r.id) ? "drop-shadow(0 0 4px rgba(255, 71, 87, 0.4))" : "none",
              }}>
                {isFavorite(r.id) ? "❤️" : "🤍"}
              </span>
            </button>
            {/* Cover */}
            <div style={{
              height: 140, background: `linear-gradient(135deg, ${r.coverColor} 0%, #1a1917 100%)`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64,
              position: "relative",
            }}>
              <img src={r.image} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              {r.badge && (
                <span style={{
                  position: "absolute", top: 12, left: 12,
                  background: "var(--amber)", color: "#1a1200", borderRadius: 6,
                  padding: "3px 10px", fontSize: 11, fontWeight: 700,
                }}>{r.badge}</span>
              )}
              {!r.isOpen && (
                <div style={{
                  position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 14, fontWeight: 600, color: "var(--text2)", letterSpacing: "0.1em",
                }}>CLOSED</div>
              )}
            </div>
            {/* Info */}
            <div style={{ padding: "16px 20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700 }}>{r.name}</h3>
                <span style={{ color: "var(--amber)", fontWeight: 700, fontSize: 14 }}>⭐ {r.rating}</span>
              </div>
              <p style={{ color: "var(--text3)", fontSize: 12, marginBottom: 12 }}>{r.description}</p>
              <div style={{ display: "flex", gap: 12, fontSize: 12, color: "var(--text2)" }}>
                <span>🍽️ {r.cuisine}</span>
                <span>⏱️ {r.deliveryTime.min}–{r.deliveryTime.max} min</span>
                <span>💳 Min {r.minOrder} EGP</span>
              </div>
            </div>
          </div>
        );
  
}