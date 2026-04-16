
import { useState } from "react";
import { useApp } from '../context/AppContext'
import  Btn  from '../components/Button'
import  Input  from '../components/Input'
import { useNavigate } from "react-router-dom";

export default function Auth() {
  const { login, setPage } = useApp();
  const [tab, setTab]     = useState("login");
  const [email, setEmail] = useState("");
  const [pass, setPass]   = useState("");
  const [name, setName]   = useState("");
  const [role, setRole]   = useState("customer");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    setError("");
    if (!email || !pass) { setError("Please fill in all fields."); return; }
    if (tab === "register" && !name) { setError("Please enter your name."); return; }
    const ok = login(email, pass, role);
    if (!ok) setError("Something went wrong. Try again.");
  };

  return (
    <div style={{ minHeight: "80vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{
        background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)",
        padding: "44px 40px", width: "100%", maxWidth: 420, animation: "fadeUp 0.5s ease",
      }}>
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🍽️</div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, color: "var(--amber)" }}>Mazboot</h1>
          <p style={{ color: "var(--text3)", fontSize: 13, marginTop: 4 }}>Delicious food, fast delivery</p>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", background: "var(--bg3)", borderRadius: "var(--radius)", padding: 4, marginBottom: 28 }}>
          {["login", "register"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              flex: 1, padding: "10px", borderRadius: 8, border: "none", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 14, transition: "all 0.2s",
              background: tab === t ? "var(--amber)" : "transparent",
              color: tab === t ? "#1a1200" : "var(--text2)",
            }}>{t === "login" ? "Sign In" : "Register"}</button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {tab === "register" && <Input label="Full Name" value={name} onChange={setName} placeholder="Your name" />}
          <Input label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <Input label="Password" type="password" value={pass} onChange={setPass} placeholder="••••••••" />

          {/* Role selector */}
          <div>
            <label style={{ fontSize: 13, color: "var(--text2)", fontWeight: 500, display: "block", marginBottom: 8 }}>Role</label>
            <div style={{ display: "flex", gap: 8 }}>
              {[
                { id: "customer", label: "👤 Customer" },
                { id: "owner",    label: "🏪 Owner" },
                { id: "admin",    label: "🛡️ Admin" },
              ].map(r => (
                <button key={r.id} onClick={() => setRole(r.id)} style={{
                  flex: 1, padding: "10px 8px", borderRadius: 8, border: `1px solid ${role === r.id ? "var(--amber)" : "var(--border)"}`,
                  background: role === r.id ? "var(--amber-glow)" : "var(--bg3)",
                  color: role === r.id ? "var(--amber)" : "var(--text2)",
                  cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 12, fontWeight: 500, transition: "all 0.2s",
                }}>{r.label}</button>
              ))}
            </div>
          </div>

          {error && <div style={{ background: "#e8443a22", border: "1px solid var(--red)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "var(--red)" }}>{error}</div>}

          <Btn onClick={handleSubmit} size="lg" style={{ width: "100%", marginTop: 4 }}>
            {tab === "login" ? "Sign In" : "Create Account"}
          </Btn>

          <button onClick={() => navigate(`/`)} style={{ background: "none", border: "none", color: "var(--text3)", cursor: "pointer", fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>
            Continue as guest →
          </button>
        </div>
      </div>
    </div>
  );
}
