import { useApp } from '../context/AppContext'
import { useState, useEffect } from 'react'
import { fetchRestaurants } from '../utils/fakeApi'
import  Btn  from '../components/Button'
import  Badge  from '../components/Badge'
import { useNavigate } from "react-router-dom";

export default function Owner() {
  const { role } = useApp();
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadRestaurant = async () => {
      try {
        const data = await fetchRestaurants();
        setRestaurant(data[0]); // demo - first restaurant
      } catch (error) {
        console.error('Failed to load restaurant:', error);
        setError(error.message || 'Failed to load restaurant.');
      } finally {
        setLoading(false);
      }
    };
    loadRestaurant();
  }, []);

  if (role !== "owner") return <AccessDenied />;

  if (loading) return <div style={{ textAlign: "center", padding: "40px" }}>Loading restaurant...</div>;
  if (error) return (
    <div style={{
      maxWidth: 600,
      margin: "80px auto",
      padding: 24,
      textAlign: "center",
      background: "var(--bg2)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)"
    }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
      <h2 style={{ color: "var(--red)", marginBottom: 12 }}>Error Loading Restaurant</h2>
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
  );
  if (!restaurant) return <div>Restaurant not found</div>;

  const r = restaurant;

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 40 }}>
        <span style={{ fontSize: 40 }}><img src={r.image} alt={r.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /></span>
        <div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 30 }}>{r.name}</h1>
          <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
            <Badge color="var(--green)">⭐ {r.rating}</Badge>
            <Badge color={r.isOpen ? "var(--green)" : "var(--text3)"}>{r.isOpen ? "Open" : "Closed"}</Badge>
          </div>
        </div>
        <Btn 
  size="sm" 
  variant="ghost" 
  style={{ marginLeft: "auto" }}
  onClick={() => alert("Edit restaurant info")}
>
  Edit Info
</Btn>
      </div>

      <div style={{ marginBottom: 32 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22 }}>Menu Items</h2>
          <Btn size="sm">+ Add Item</Btn>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {r.items.map((item, i) => (
            <div key={item.id} style={{
              background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
              padding: "14px 20px", display: "flex", alignItems: "center", gap: 14,
              animation: `fadeUp 0.4s ${i * 0.05}s ease both`,
            }}>
              <span style={{ fontSize: 28 }}>{item.Image ? (
  <img
    src={item.Image}
    alt={item.name}
    style={{ width: 100, height: 100, objectFit: "cover", borderRadius: 8 }}
  />
) : (
  <span style={{ fontSize: 40 }}>{item.emoji}</span>
)}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>{item.category} · {item.desc}</div>
              </div>
              <span style={{ color: "var(--amber)", fontWeight: 700 }}>{item.price} EGP</span>
              <div style={{ display: "flex", gap: 8 }}>
                <Btn variant="ghost" size="sm">Edit</Btn>
                <Btn variant="danger" size="sm">Delete</Btn>
              </div>
            </div>
          ))}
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
      <Btn onClick={() => navigate("/")}>Go Home</Btn>
    </div>
  );
}
