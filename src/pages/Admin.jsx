import { useApp } from '../context/AppContext'
import { useState, useEffect } from 'react'
import { fetchRestaurants } from '../utils/fakeApi'
import  Btn  from '../components/Button'
import  Badge  from '../components/Badge'
import { useNavigate } from "react-router-dom";



export default function Admin() {
  const { role } = useApp();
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
        setError(error.message || 'Failed to load restaurants.');
      } finally {
        setLoading(false);
      }
    };
    loadRestaurants();
  }, []);

  if (role !== "admin") return <AccessDenied />;

  const stats = [
    { label: "Total Restaurants", value: restaurants.length, icon: "🏪", color: "var(--amber)" },
    { label: "Menu Items", value: restaurants.reduce((s, r) => s + r.items.length, 0), icon: "🍽️", color: "var(--green)" },
    { label: "Active Now", value: restaurants.filter(r => r.isOpen).length, icon: "🟢", color: "#5b8dd9" },
    { label: "Avg Rating", value: restaurants.length > 0 ? (restaurants.reduce((s, r) => s + r.rating, 0) / restaurants.length).toFixed(1) : "0.0", icon: "⭐", color: "#f5a623" },
  ];

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 40 }}>
        <span style={{ fontSize: 32 }}>🛡️</span>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32 }}>Admin Dashboard</h1>
          <p style={{ color: "var(--text2)", fontSize: 14 }}>System overview and management</p>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 40 }}>
        {stats.map((s, i) => (
          <div key={s.label} style={{
            background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
            padding: "20px 24px", animation: `fadeUp 0.4s ${i * 0.07}s ease both`,
          }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color, fontFamily: "'Playfair Display', serif" }}>{s.value}</div>
            <div style={{ fontSize: 13, color: "var(--text2)", marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Restaurant table */}
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 20 }}>Restaurants</h3>
          <Btn size="sm">+ Add Restaurant</Btn>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
                {["Restaurant", "Cuisine", "Status", "Rating", "Items", "Actions"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td colSpan="6" style={{ padding: "40px", textAlign: "center" }}>
                    Error: {error}
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan="6" style={{ padding: "40px", textAlign: "center" }}>
                    Loading restaurants...
                  </td>
                </tr>
              ) : (
                restaurants.map((r, i) => (
                  <tr key={r.id}>
                    <td style={{ padding: "14px 20px" }}>
                      <div>{r.name}</div>
                    </td>
                    <td style={{ padding: "14px 20px" }}>{r.cuisine}</td>
                    <td style={{ padding: "14px 20px" }}>{r.isOpen ? "Open" : "Closed"}</td>
                    <td style={{ padding: "14px 20px" }}>⭐ {r.rating}</td>
                    <td style={{ padding: "14px 20px" }}>{r.items.length}</td>
                    <td style={{ padding: "14px 20px" }}>
                      <Btn variant="ghost" size="sm">Edit</Btn>
                      <Btn variant="danger" size="sm">Delete</Btn>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


function AccessDenied() {
  const { setPage } = useApp();
  const navigate = useNavigate();
  return (
    <div style={{ maxWidth: 500, margin: "80px auto", padding: 24, textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>🚫</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, marginBottom: 12 }}>Access Denied</h2>
      <p style={{ color: "var(--text2)", marginBottom: 28 }}>You don't have permission to view this page.</p>
      <Btn onClick={() => navigate(`/`)}>Go Home</Btn>
    </div>
  );
}

