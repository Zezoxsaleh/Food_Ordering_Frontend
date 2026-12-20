
import { useState } from "react";
import { RESTAURANTS } from '../data/restaurants'
import { useNavigate } from "react-router-dom";


export default function Home() {
      const navigate = useNavigate();
      const [search, setSearch] = useState("");
      const [filter, setFilter] = useState("All");
      const [sort, setSort] = useState("recommended");
      const [view, setView] = useState("grid");
      const [selectedId, setSelectedId] = useState(null);
    
      const cuisines = ["All", ...new Set(RESTAURANTS.map(r => r.cuisine))];
      const deliveryMinutes = r => parseInt(r.deliveryTime, 10) || 999;
      const SORTERS = {
        recommended: (a, b) => (b.isOpen - a.isOpen) || (b.rating - a.rating),
        rating: (a, b) => b.rating - a.rating,
        delivery: (a, b) => deliveryMinutes(a) - deliveryMinutes(b),
        price: (a, b) => a.minOrder - b.minOrder,
        name: (a, b) => a.name.localeCompare(b.name),
      };
      const filtered = RESTAURANTS
        .filter(r =>
          r.name.toLowerCase().includes(search.toLowerCase()) &&
          (filter === "All" || r.cuisine === filter)
        )
        .sort(SORTERS[sort]);
    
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
          <div className="stats-bar" style={{
            display: "flex", gap: 24, marginBottom: 40, padding: "16px 24px",
            background: "var(--bg2)", borderRadius: "var(--radius)", border: "1px solid var(--border)",
            animation: "fadeUp 0.8s ease",
          }}>
            {[
              { label: "Restaurants", value: RESTAURANTS.length },
              { label: "Open now", value: RESTAURANTS.filter(r => r.isOpen).length },
              { label: "Avg delivery", value: "28 min" },
              { label: "Happy customers", value: "12K+" },
            ].map(s => (
              <div key={s.label} style={{ flex: 1, textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 700, whiteSpace: "nowrap", fontFamily: "'Playfair Display', serif", color: "var(--amber)" }}>{s.value}</div>
                <div style={{ fontSize: 12, color: "var(--text3)", marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
    
          {/* Sort + view switch */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            marginBottom: 20, animation: "fadeUp 0.85s ease",
          }}>
            <span style={{ color: "var(--text2)", fontSize: 14, flex: 1, minWidth: 140 }}>
              {filtered.length} {filtered.length === 1 ? "restaurant" : "restaurants"}
              {filter !== "All" ? ` · ${filter}` : ""}
            </span>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "var(--text2)" }}>
              Sort by
              <select value={sort} onChange={e => setSort(e.target.value)} aria-label="Sort restaurants"
                style={{
                  background: "var(--bg2)", color: "var(--text)", border: "1px solid var(--border)",
                  borderRadius: 8, padding: "9px 12px", fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                  cursor: "pointer", outline: "none",
                }}>
                <option value="recommended">Recommended</option>
                <option value="rating">⭐ Rating</option>
                <option value="delivery">⏱️ Delivery time</option>
                <option value="price">💸 Price (min order)</option>
                <option value="name">Name A–Z</option>
              </select>
            </label>
            <div role="group" aria-label="View" style={{
              display: "flex", background: "var(--bg2)", border: "1px solid var(--border)",
              borderRadius: 8, padding: 3, gap: 3,
            }}>
              {[["grid", "▦ Grid"], ["map", "🗺️ Map"]].map(([value, label]) => (
                <button key={value} onClick={() => setView(value)} aria-pressed={view === value} style={{
                  padding: "7px 14px", borderRadius: 6, fontSize: 14, fontWeight: 500, cursor: "pointer",
                  fontFamily: "'DM Sans', sans-serif", border: "none", transition: "all 0.2s",
                  background: view === value ? "var(--amber)" : "transparent",
                  color: view === value ? "#1a1200" : "var(--text2)",
                }}>{label}</button>
              ))}
            </div>
          </div>

          {/* Restaurant grid / map */}
          {filtered.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "64px 24px", background: "var(--bg2)",
              border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
            }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
              <p style={{ color: "var(--text2)" }}>No restaurants match “{search}”{filter !== "All" ? ` in ${filter}` : ""}.</p>
            </div>
          ) : view === "map" ? (
            <RestaurantMap restaurants={filtered} selectedId={selectedId}
              onSelect={setSelectedId} onOpen={id => navigate(`/menu/${id}`)} />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: 24 }}>
              {filtered.map((r, i) => (
                <RestaurantCard key={r.id} restaurant={r} delay={i * 0.08}
                  onClick={() => navigate(`/menu/${r.id}`)}
                />
              ))}
            </div>
          )}
        </div>
      );
    }


     function RestaurantCard({ restaurant: r, onClick, delay }) {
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
            }}>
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
              <div className="card-meta" style={{ display: "flex", gap: "4px 12px", fontSize: 12, color: "var(--text2)", flexWrap: "wrap" }}>
                <span>📍 {r.area}</span>
                <span>🍽️ {r.cuisine}</span>
                <span>⏱️ {r.deliveryTime} min</span>
                <span>💳 Min {r.minOrder} EGP</span>
              </div>
            </div>
          </div>
        );
  
}
     // Stylized Cairo map (demo locations from the mock data, no external tiles).
     // Pins are placed by projecting each restaurant's lat/lng into the panel.
     const MAP_BOUNDS = { latMin: 29.915, latMax: 30.125, lngMin: 31.155, lngMax: 31.425 };
     function project(lat, lng) {
       return {
         left: `${((lng - MAP_BOUNDS.lngMin) / (MAP_BOUNDS.lngMax - MAP_BOUNDS.lngMin)) * 100}%`,
         top: `${(1 - (lat - MAP_BOUNDS.latMin) / (MAP_BOUNDS.latMax - MAP_BOUNDS.latMin)) * 100}%`,
       };
     }

     function RestaurantMap({ restaurants, selectedId, onSelect, onOpen }) {
       const selected = restaurants.find(r => r.id === selectedId) || null;
       return (
         <div style={{
           position: "relative", height: 520, maxHeight: "75vh", overflow: "hidden",
           background: "#16140f", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
           animation: "fadeUp 0.5s ease",
         }}>
           {/* streets */}
           <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1000 520"
             style={{ position: "absolute", inset: 0 }} aria-hidden="true">
             {Array.from({ length: 13 }, (_, i) => (
               <line key={`v${i}`} x1={i * 84} y1="0" x2={i * 84 - 120} y2="520" stroke="#26231d" strokeWidth="10" />
             ))}
             {Array.from({ length: 8 }, (_, i) => (
               <line key={`h${i}`} x1="0" y1={i * 76} x2="1000" y2={i * 76 + 40} stroke="#26231d" strokeWidth="10" />
             ))}
             <path d="M150,-20 C190,120 120,240 165,380 C185,450 160,500 175,540"
               fill="none" stroke="#1d3a4a" strokeWidth="46" strokeLinecap="round" />
             <path d="M150,-20 C190,120 120,240 165,380 C185,450 160,500 175,540"
               fill="none" stroke="#27506b" strokeWidth="30" strokeLinecap="round" />
           </svg>
           <span style={{ position: "absolute", left: "13%", top: "46%", transform: "rotate(78deg)", color: "#5b8dd9", fontSize: 12, letterSpacing: "0.2em" }}>NILE</span>
           {[["Zamalek", 30.062, 31.208], ["Maadi", 29.958, 31.245], ["Nasr City", 30.055, 31.355], ["Heliopolis", 30.09, 31.315]].map(([label, lat, lng]) => (
             <span key={label} style={{
               position: "absolute", ...project(lat, lng), transform: "translate(-50%, 14px)",
               color: "var(--text3)", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em",
               textTransform: "uppercase", pointerEvents: "none", whiteSpace: "nowrap",
             }}>{label}</span>
           ))}

           {/* pins */}
           {restaurants.map(r => {
             const active = r.id === selectedId;
             return (
               <button key={r.id} onClick={() => onSelect(active ? null : r.id)}
                 aria-label={`${r.name}, ${r.area}, rated ${r.rating}${r.isOpen ? "" : ", closed"}`}
                 style={{
                   position: "absolute", ...project(r.lat, r.lng),
                   transform: "translate(-50%, -100%)", zIndex: active ? 3 : 2,
                   display: "flex", flexDirection: "column", alignItems: "center",
                   background: "none", border: "none", cursor: "pointer", padding: 0,
                   opacity: r.isOpen ? 1 : 0.55, fontFamily: "'DM Sans', sans-serif",
                 }}>
                 <span style={{
                   display: "flex", alignItems: "center", gap: 5, whiteSpace: "nowrap",
                   background: active ? "var(--amber)" : "var(--bg2)",
                   color: active ? "#1a1200" : "var(--text)",
                   border: `1px solid ${active ? "var(--amber)" : "var(--border)"}`,
                   borderRadius: 999, padding: "5px 11px", fontSize: 13, fontWeight: 600,
                   boxShadow: "0 6px 20px rgba(0,0,0,0.55)",
                 }}>
                   <span style={{ color: active ? "#1a1200" : "var(--amber)" }}>★ {r.rating}</span>
                   <span className="map-pin-name">{r.name}</span>
                 </span>
                 <span style={{
                   width: 0, height: 0, borderLeft: "6px solid transparent", borderRight: "6px solid transparent",
                   borderTop: `8px solid ${active ? "var(--amber)" : "var(--bg2)"}`,
                 }} />
               </button>
             );
           })}

           {/* selected restaurant card */}
           {selected && (
             <div style={{
               position: "absolute", left: 16, bottom: 16, zIndex: 4, width: 300, maxWidth: "calc(100% - 32px)",
               background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
               overflow: "hidden", boxShadow: "var(--shadow)", animation: "fadeUp 0.3s ease",
             }}>
               <img src={selected.image} alt={selected.name} style={{ width: "100%", height: 110, objectFit: "cover", display: "block" }} />
               <div style={{ padding: "14px 16px" }}>
                 <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                   <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18 }}>{selected.name}</h3>
                   <span style={{ color: "var(--amber)", fontWeight: 700, fontSize: 14 }}>⭐ {selected.rating}</span>
                 </div>
                 <p style={{ color: "var(--text3)", fontSize: 12, margin: "4px 0 10px" }}>
                   📍 {selected.area} · 🍽️ {selected.cuisine} · ⏱️ {selected.deliveryTime} min · Min {selected.minOrder} EGP
                   {selected.isOpen ? "" : " · Closed"}
                 </p>
                 <button onClick={() => selected.isOpen && onOpen(selected.id)} disabled={!selected.isOpen} style={{
                   width: "100%", padding: "10px 16px", borderRadius: 8, border: "none",
                   background: selected.isOpen ? "var(--amber)" : "var(--surface)",
                   color: selected.isOpen ? "#1a1200" : "var(--text3)",
                   fontWeight: 600, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                   cursor: selected.isOpen ? "pointer" : "not-allowed",
                 }}>{selected.isOpen ? "View menu" : "Closed now"}</button>
               </div>
             </div>
           )}
         </div>
       );
     }
