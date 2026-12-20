
import { useApp } from '../context/AppContext'
import { useNotification } from '../context/NotificationContext'
import { STATUS_COLORS, STATUS_FLOW, STATUS_EMOJI, STATUS_LABELS } from '../data/restaurants'

import  Badge   from '../components/Badge.jsx'
import  Btn   from '../components/Button.jsx'
import { useNavigate } from "react-router-dom";
export default function Tracking() {
  const { orders, activeOrder, setActiveOrder, setPage } = useApp();
  const { showSuccess, showInfo } = useNotification();
  const selected = activeOrder || orders[0];
  const navigate = useNavigate();
  if (!selected) return (
    <div style={{ maxWidth: 600, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
      <div style={{ fontSize: 80, marginBottom: 20 }}>📦</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, marginBottom: 12 }}>No active orders</h2>
      <Btn onClick={() => navigate(`/`)}>Order Now</Btn>
    </div>
  );

  const si = selected.statusIndex || STATUS_FLOW.indexOf(selected.status);

  const simulateStatusProgress = () => {
    const currentIndex = STATUS_FLOW.indexOf(selected.status);
    if (currentIndex < STATUS_FLOW.length - 1) {
      const nextStatus = STATUS_FLOW[currentIndex + 1];
      // In a real app, this would update the order status on the server
      // For demo purposes, we'll just show the notification
      switch (nextStatus) {
        case 'confirmed':
          showSuccess('Order confirmed ✅');
          break;
        case 'preparing':
          showInfo('Preparing your food 🍳');
          break;
        case 'on_the_way':
          showInfo('On the way 🚴‍♂️');
          break;
        case 'delivered':
          showSuccess('Delivered 🎉');
          break;
        default:
          showInfo(`Status updated to ${STATUS_LABELS[nextStatus] || nextStatus}`);
      }
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "40px 24px", animation: "fadeUp 0.5s ease" }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, marginBottom: 4 }}>Live Tracking</h1>
      <p style={{ color: "var(--text2)", marginBottom: 32 }}>Order {selected.id} · {selected.restaurantName}</p>

      {/* Status card */}
      <div style={{
        background: "var(--bg2)", border: `2px solid ${STATUS_COLORS[selected.status]}`,
        borderRadius: "var(--radius-lg)", padding: "28px 32px", marginBottom: 32,
        boxShadow: `0 0 40px ${STATUS_COLORS[selected.status]}22`,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <span style={{ fontSize: 48 }}>{STATUS_EMOJI[selected.status]}</span>
          <div>
            <div style={{ fontSize: 13, color: "var(--text3)", marginBottom: 4 }}>Current status</div>
            <div style={{ fontSize: 24, fontWeight: 700, color: STATUS_COLORS[selected.status], fontFamily: "'Playfair Display', serif" }}>
              {STATUS_LABELS[selected.status] || selected.status}
            </div>
          </div>
          {selected.status !== "delivered" && (
            <div style={{ marginLeft: "auto", width: 20, height: 20, borderRadius: "50%", border: `3px solid ${STATUS_COLORS[selected.status]}`, borderTopColor: "transparent", animation: "spin 1s linear infinite" }} />
          )}
        </div>

        {/* Progress bar */}
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
            {STATUS_FLOW.map((s, i) => (
              <div key={s} style={{ textAlign: "center", flex: 1 }}>
                <div style={{
                  width: 28, height: 28, borderRadius: "50%", margin: "0 auto 6px",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
                  background: i <= si ? STATUS_COLORS[selected.status] : "var(--bg3)",
                  border: `2px solid ${i <= si ? STATUS_COLORS[selected.status] : "var(--border)"}`,
                  transition: "all 0.5s ease",
                }}>
                  {i <= si ? "✓" : ""}
                </div>
                <div style={{ fontSize: 10, color: i <= si ? "var(--text)" : "var(--text3)", lineHeight: 1.3, maxWidth: 60, margin: "0 auto" }}>{s}</div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", top: 13, left: 24, right: 24, height: 2, background: "var(--border)", zIndex: 0 }}>
            <div style={{ height: "100%", background: STATUS_COLORS[selected.status], transition: "width 1s ease", width: `${(si / (STATUS_FLOW.length - 1)) * 100}%` }} />
          </div>
        </div>

        {/* Demo: Simulate next status */}
        {selected.status !== "delivered" && (
          <div style={{ marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--border)" }}>
            <Btn
              onClick={simulateStatusProgress}
              size="sm"
              style={{ background: "var(--bg3)", border: "1px solid var(--border)" }}
            >
              🚀 Simulate Next Status (Demo)
            </Btn>
          </div>
        )}
      </div>

      {/* Order items */}
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "20px 24px", marginBottom: 20 }}>
        <h3 style={{ marginBottom: 16, fontFamily: "'Playfair Display', serif" }}>Order Summary</h3>
        {selected.items.map(item => (
          <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10, fontSize: 14 }}>
            {item.image ? (
              <img src={item.image} alt={item.name} style={{ width: 56, height: 56, objectFit: "cover", borderRadius: 8, display: "block", flexShrink: 0 }} />
            ) : (
              <span style={{ fontSize: 28 }}>{item.emoji}</span>
            )}
            <span style={{ flex: 1 }}>{item.name} × {item.qty}</span>
            <span style={{ color: "var(--amber)", fontWeight: 600 }}>{item.price * item.qty} EGP</span>
          </div>
        ))}
        <div style={{ borderTop: "1px solid var(--border)", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
          <span>Total</span><span style={{ color: "var(--amber)" }}>{selected.total} EGP</span>
        </div>
      </div>

      {/* Past orders */}
      {orders.length > 1 && (
        <div>
          <h3 style={{ marginBottom: 16, fontFamily: "'Playfair Display', serif", color: "var(--text2)", fontSize: 16 }}>Past Orders</h3>
          {orders.slice(1).map(o => (
            <div key={o.id} onClick={() => setActiveOrder(o)} style={{
              background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)",
              padding: "14px 18px", marginBottom: 8, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center",
              transition: "border-color 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "var(--amber)"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{o.id} · {o.restaurantName}</div>
                <div style={{ fontSize: 12, color: "var(--text3)" }}>{o.items.length} items · {o.total} EGP</div>
              </div>
              <Badge color={STATUS_COLORS[o.status]}>{o.status}</Badge>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}