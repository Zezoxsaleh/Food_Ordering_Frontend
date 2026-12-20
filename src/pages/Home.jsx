
import { useApp } from '../context/AppContext'
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchRestaurants } from '../utils/fakeApi'
import SmartPicksSection from '../components/SmartPicksSection'


export default function Home() {
      const navigate = useNavigate();
      const { setSelectedRestaurant } = useApp();
      const [search, setSearch] = useState("");
      const [cuisineFilter, setCuisineFilter] = useState("All");
      const [categoryFilter, setCategoryFilter] = useState("All");
      const [smartPick, setSmartPick] = useState(null);
      const [restaurants, setRestaurants] = useState([]);
      const [loading, setLoading] = useState(true);
      const [error, setError] = useState(null);
      const [currentSlide, setCurrentSlide] = useState(0);
      const [sort, setSort] = useState("recommended");
      const [view, setView] = useState("grid");
      const [selectedId, setSelectedId] = useState(null);
      
      const offers = [
        { image: "/imgs/Cairo Grill House menu special offer.webp", title: "Cairo Grill House menu offer", restaurant: "Cairo Grill House" },
        { image: "/imgs/Burger Republic menu special offer.webp", title: "Burger Republic menu offer", restaurant: "Burger Republic" },
        { image: "/imgs/Sakura Sushi menu special offer.webp", title: "Sakura Sushi menu offer", restaurant: "Sakura Sushi" },
        { image: "/imgs/Pizza Palazzo menu special offer.webp", title: "Pizza Palazzo menu offer", restaurant: "Pizza Palazzo" },
        { image: "/imgs/BBQ Ranch Melt offer.webp", title: "BBQ Ranch Melt offer", restaurant: "Burger Republic" },
        { image: "/imgs/Koshary Deluxe & Om Ali offer.webp", title: "Koshary Deluxe & Om Ali", restaurant: "Cairo Grill House" },
      ];
      
      useEffect(() => {
        const interval = setInterval(() => {
          setCurrentSlide((prev) => (prev + 1) % offers.length);
        }, 4000);
        return () => clearInterval(interval);
      }, [offers.length]);
    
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
      const categories = ["All", ...new Set(restaurants.flatMap(r => r.items.map(item => item.category)))];

      const filterBySmartPick = (restaurant) => {
        if (!smartPick) return true;
        switch (smartPick) {
          case "top-rated":
            return restaurant.rating >= 4.7;
          case "near-you":
            return restaurant.isOpen;
          case "fast-delivery":
            return restaurant.deliveryTime.max <= 30;
          case "budget-friendly":
            return restaurant.minOrder <= 80;
          case "trending-now":
            return Boolean(restaurant.badge) || restaurant.rating >= 4.7;
          default:
            return true;
        }
      };

      const SORTERS = {
        recommended: (a, b) => (b.isOpen - a.isOpen) || (b.rating - a.rating),
        rating: (a, b) => b.rating - a.rating,
        delivery: (a, b) => a.deliveryTime.min - b.deliveryTime.min,
        price: (a, b) => a.minOrder - b.minOrder,
        name: (a, b) => a.name.localeCompare(b.name),
      };
      const filtered = restaurants
        .filter(r =>
          r.name.toLowerCase().includes(search.toLowerCase()) &&
          (cuisineFilter === "All" || r.cuisine === cuisineFilter) &&
          (categoryFilter === "All" || r.items.some(item => item.category === categoryFilter))
        )
        .filter(filterBySmartPick)
        .sort(SORTERS[sort]);

      const handleSmartPick = (pickId) => {
        setSmartPick(pickId);
        setSearch("");
        setCuisineFilter("All");
        setCategoryFilter("All");
        console.log("Smart Picks selected:", pickId);
      };
    
      return (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
          {/* Hero & Offers */}
          <div className="home-hero" style={{ display: "flex", gap: 40, marginBottom: 56, alignItems: "center", animation: "fadeUp 0.6s ease" }}>
            {/* Hero Text */}
            <div style={{ flex: 1, textAlign: "left" }}>
              <p style={{ color: "var(--amber)", fontFamily: "'DM Mono', monospace", fontSize: 12, letterSpacing: "0.15em", marginBottom: 12, textTransform: "uppercase" }}>
                Order in Cairo
              </p>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(42px, 6vw, 72px)", fontWeight: 900, lineHeight: 1.1, marginBottom: 16 }}>
                Great food,<br /><em style={{ color: "var(--amber)" }}>delivered fast.</em>
              </h1>
              <p style={{ color: "var(--text2)", fontSize: 17, maxWidth: 480, margin: "0" }}>
                Browse top restaurants and get fresh meals to your door.
              </p>
            </div>
            
            {/* Offers Slideshow */}
            <div style={{ flex: 1, maxWidth: 500 }}>
              <div style={{ position: "relative", borderRadius: "var(--radius)", overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.1)" }}>
                <div style={{ 
                  display: "flex", 
                  transition: "transform 0.5s ease", 
                  transform: `translateX(-${currentSlide * 100}%)` 
                }}>
                  {offers.map((offer, index) => (
                    <div key={index} style={{ minWidth: "100%", position: "relative" }}>
                      <img 
                        src={offer.image} 
                        alt={offer.title}
                        onClick={() => {
                          const restaurant = restaurants.find(r => r.name === offer.restaurant);
                          if (restaurant) {
                            setSelectedRestaurant(restaurant);
                            navigate(`/menu/${restaurant.id}`);
                          }
                        }}
                        style={{ width: "100%", height: 350, objectFit: "cover", cursor: "pointer" }}
                      />
                      <div style={{ 
                        position: "absolute", 
                        bottom: 0, 
                        left: 0, 
                        right: 0, 
                        background: "linear-gradient(transparent, rgba(0,0,0,0.8))",
                        padding: "20px",
                        color: "white"
                      }}>
                        <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{offer.title}</h3>
                        <p style={{ margin: "4px 0 0 0", fontSize: 14, opacity: 0.9 }}>{offer.restaurant}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Navigation Dots */}
                <div style={{ 
                  position: "absolute", 
                  bottom: 10, 
                  left: "50%", 
                  transform: "translateX(-50%)", 
                  display: "flex", 
                  gap: 8 
                }}>
                  {offers.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentSlide(index)}
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        border: "none",
                        background: currentSlide === index ? "var(--amber)" : "rgba(255,255,255,0.5)",
                        cursor: "pointer",
                        transition: "background 0.3s"
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
    
          <SmartPicksSection selectedId={smartPick} onFilterSelect={handleSmartPick} />

          {/* Search + Filters */}
          <div style={{ display: "flex", gap: 12, margin: "40px 0 40px", animation: "fadeUp 0.7s ease", alignItems: "flex-end", flexWrap: "wrap" }}>
            <div style={{ flex: 1, maxWidth: 480, position: "relative", display: "flex", flexDirection: "column" }}>
              <label style={{ fontSize: 12, color: "var(--text2)", fontWeight: 500, marginBottom: 4 }}>Search:</label>
              <div style={{ position: "relative" }}>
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
            </div>
            <div style={{ display: "flex", flexDirection: "column", minWidth: 150 }}>
              <label style={{ fontSize: 12, color: "var(--text2)", fontWeight: 500, marginBottom: 4 }}>Cuisine:</label>
              <select value={cuisineFilter} onChange={e => setCuisineFilter(e.target.value)} style={{
                width: "100%", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
                color: "var(--text)", padding: "14px 16px", fontSize: 15, fontFamily: "'DM Sans', sans-serif",
                outline: "none", transition: "border-color 0.2s", cursor: "pointer",
              }}
                onFocus={e => e.target.style.borderColor = "var(--amber)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              >
                {cuisines.map(c => (
                  <option key={c} value={c} style={{ background: "var(--bg2)", color: "var(--text)" }}>{c}</option>
                ))}
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", minWidth: 150 }}>
              <label style={{ fontSize: 12, color: "var(--text2)", fontWeight: 500, marginBottom: 4 }}>Category:</label>
              <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} style={{
                width: "100%", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
                color: "var(--text)", padding: "14px 16px", fontSize: 15, fontFamily: "'DM Sans', sans-serif",
                outline: "none", transition: "border-color 0.2s", cursor: "pointer",
              }}
                onFocus={e => e.target.style.borderColor = "var(--amber)"}
                onBlur={e => e.target.style.borderColor = "var(--border)"}
              >
                {categories.map(c => (
                  <option key={c} value={c} style={{ background: "var(--bg2)", color: "var(--text)" }}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ height: 1, background: "var(--border)", margin: "24px 0" }} />

          {/* Sort + view switch */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
            marginBottom: 20, animation: "fadeUp 0.85s ease",
          }}>
            <span style={{ color: "var(--text2)", fontSize: 14, flex: 1, minWidth: 140 }}>
              {loading ? "Loading…" : `${filtered.length} ${filtered.length === 1 ? "restaurant" : "restaurants"}`}
              {cuisineFilter !== "All" ? ` · ${cuisineFilter}` : ""}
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
          {view === "map" && !loading && !error ? (
            filtered.length === 0 ? (
              <EmptyResults search={search} />
            ) : (
              <RestaurantMap restaurants={filtered} selectedId={selectedId}
                onSelect={setSelectedId} onOpen={id => navigate(`/menu/${id}`)} />
            )
          ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: 24 }}>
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
            ) : filtered.length === 0 ? (
              <div style={{ gridColumn: "1 / -1" }}><EmptyResults search={search} /></div>
            ) : (
              filtered.map((r, i) => (
                <RestaurantCard key={r.id} restaurant={r} delay={i * 0.08}
                  onClick={() => navigate(`/menu/${r.id}`)}
                />
              ))
            )}
          </div>
          )}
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
              <div className="card-meta" style={{ display: "flex", gap: "4px 12px", fontSize: 12, color: "var(--text2)", flexWrap: "wrap" }}>
                <span>📍 {r.area}</span>
                <span>🍽️ {r.cuisine}</span>
                <span>⏱️ {r.deliveryTime.min}–{r.deliveryTime.max} min</span>
                <span>💳 Min {r.minOrder} EGP</span>
              </div>
            </div>
          </div>
        );
  
}

     function EmptyResults({ search }) {
       return (
         <div style={{
           textAlign: "center", padding: "64px 24px", background: "var(--bg2)",
           border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
         }}>
           <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
           <p style={{ color: "var(--text2)" }}>No restaurants match{search ? ` “${search}”` : " these filters"}.</p>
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
                   📍 {selected.area} · 🍽️ {selected.cuisine} · ⏱️ {selected.deliveryTime.min}–{selected.deliveryTime.max} min · Min {selected.minOrder} EGP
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
