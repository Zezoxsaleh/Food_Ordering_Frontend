import { useApp } from '../context/AppContext'
import { STATUS_COLORS, STATUS_EMOJI, STATUS_LABELS } from '../data/restaurants'
import  Btn  from '../components/Button'
import  Badge  from '../components/Badge'
import { useNavigate } from "react-router-dom";

export default function Orders() {
  const { orders, setActiveOrder, setPage, page, user } = useApp();
  const navigate = useNavigate();

  if (!user) return (
    <div style={{ maxWidth: 600, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>🔐</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, marginBottom: 12 }}>Sign in to see your orders</h2>
      <Btn onClick={() => navigate(`/auth`)}>Sign In</Btn>
    </div>
  );

  if (orders.length === 0) return (
    <div style={{ maxWidth: 600, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
      <div style={{ fontSize: 80, marginBottom: 20 }}>📋</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, marginBottom: 12 }}>No orders yet</h2>
      <p style={{ color: "var(--text2)", marginBottom: 28 }}>Your order history will appear here.</p>
      <Btn onClick={() => navigate(`/`)}>Start Ordering</Btn>
    </div>
  );

  return (
    <div style={{ maxWidth: 800, margin: "0 auto", padding: "40px 24px" }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, marginBottom: 32 }}>My Orders</h1>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {orders.map((o, i) => (
          <div key={o.id} onClick={() => { setActiveOrder(o); navigate(`/tracking/${o.id}`); }} style={{
            background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
            padding: "20px 24px", cursor: "pointer", transition: "all 0.2s",
            animation: `fadeUp 0.4s ${i * 0.06}s ease both`,
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--amber)"; e.currentTarget.style.transform = "translateX(4px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = ""; }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
              <div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "var(--amber)", marginBottom: 4 }}>{o.id}</div>
                <div style={{ fontWeight: 700, fontSize: 17, fontFamily: "'Playfair Display', serif" }}>{o.restaurantName}</div>
              </div>
              <Badge color={STATUS_COLORS[o.status]}>{STATUS_EMOJI[o.status]} {STATUS_LABELS[o.status] || o.status}</Badge>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              {o.items.map(item => (
                <span key={item.id} style={{ background: "var(--bg3)", borderRadius: 6, padding: "3px 10px", fontSize: 12, color: "var(--text2)" }}>
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: 30, height: 30, objectFit: "cover", borderRadius: 4, marginRight: 8 }}
                    />
                  ) : (
                    <span style={{ fontSize: 20 }}>{item.emoji}</span>
                  )}
                  {item.name} ×{item.qty}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "var(--text2)" }}>
              <span>Placed at {o.placedAt}</span>
              <span style={{ color: "var(--amber)", fontWeight: 700 }}>{o.total} EGP →</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}