import { useApp } from '../context/AppContext'
import { useState, useEffect, useCallback } from 'react'
import { fetchRestaurants, getRestaurantsWithOwners, assignOwnerToRestaurant, removeOwnerFromRestaurant } from '../utils/fakeApi'
import Btn from '../components/Button'
import Badge from '../components/Badge'
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const { role } = useApp();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [restaurants, setRestaurants] = useState([]);
  const [users, setUsers] = useState([]);
  const [owners, setOwners] = useState([]);
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const restaurantsData = await getRestaurantsWithOwners();
      setRestaurants(restaurantsData);
      
      // Simulate loading other data from localStorage or API
      const storedUsers = JSON.parse(localStorage.getItem('admin-users') || '[]');
      const storedOwners = JSON.parse(localStorage.getItem('admin-owners') || '[]');
      const storedRiders = JSON.parse(localStorage.getItem('admin-riders') || '[]');
      
      setUsers(storedUsers);
      setOwners(storedOwners);
      setRiders(storedRiders);
    } catch (error) {
      console.error('Failed to load data:', error);
      setError(error.message || 'Failed to load data.');
    } finally {
      setLoading(false);
    }
  };

  if (role !== "admin") return <AccessDenied navigate={navigate} />;

  const tabs = [
    { id: "dashboard", label: "📊 Dashboard", icon: "🛡️" },
    { id: "restaurants", label: "🏪 Restaurants", icon: "🍽️" },
    { id: "owners", label: "👨‍💼 Restaurant Owners", icon: "👤" },
    { id: "users", label: "👥 Users", icon: "🧑" },
    { id: "riders", label: "🏍️ Riders", icon: "🚗" },
    { id: "payments", label: "💳 Payments", icon: "💰" },
    { id: "reports", label: "📈 Reports", icon: "📊" },
  ];

  const openModal = (type, item = null) => {
    setModalType(type);
    setEditingId(item?.id || null);
    if (item) {
      setFormData(item);
    } else {
      setFormData({});
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalType(null);
    setEditingId(null);
    setFormData({});
  };

  const handleSave = (data) => {
    if (modalType === "owner") {
      if (editingId) {
        setOwners(owners.map(o => o.id === editingId ? { ...data, id: editingId } : o));
      } else {
        setOwners([...owners, { ...data, id: Date.now() }]);
      }
      localStorage.setItem('admin-owners', JSON.stringify(owners));
    } else if (modalType === "user") {
      if (editingId) {
        setUsers(users.map(u => u.id === editingId ? { ...data, id: editingId } : u));
      } else {
        setUsers([...users, { ...data, id: Date.now() }]);
      }
      localStorage.setItem('admin-users', JSON.stringify(users));
    } else if (modalType === "rider") {
      if (editingId) {
        setRiders(riders.map(r => r.id === editingId ? { ...data, id: editingId } : r));
      } else {
        setRiders([...riders, { ...data, id: Date.now() }]);
      }
      localStorage.setItem('admin-riders', JSON.stringify(riders));
    }
    closeModal();
  };

  const handleDelete = (type, id) => {
    if (type === "owner") {
      setOwners(owners.filter(o => o.id !== id));
      localStorage.setItem('admin-owners', JSON.stringify(owners));
    } else if (type === "user") {
      setUsers(users.filter(u => u.id !== id));
      localStorage.setItem('admin-users', JSON.stringify(users));
    } else if (type === "rider") {
      setRiders(riders.filter(r => r.id !== id));
      localStorage.setItem('admin-riders', JSON.stringify(riders));
    }
  };

  const handleAssignOwner = async (restaurantId, ownerEmail) => {
    try {
      await assignOwnerToRestaurant(restaurantId, ownerEmail);
      // Refresh restaurants data
      const restaurantsData = await getRestaurantsWithOwners();
      setRestaurants(restaurantsData);
    } catch (error) {
      console.error('Failed to assign owner:', error);
      alert(error.message || 'Failed to assign owner to restaurant.');
    }
  };

  const handleRemoveOwner = async (restaurantId) => {
    try {
      await removeOwnerFromRestaurant(restaurantId);
      // Refresh restaurants data
      const restaurantsData = await getRestaurantsWithOwners();
      setRestaurants(restaurantsData);
    } catch (error) {
      console.error('Failed to remove owner:', error);
      alert(error.message || 'Failed to remove owner from restaurant.');
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Header */}
      <div style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)", padding: "24px" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 32 }}>🛡️</span>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, margin: 0 }}>Admin Dashboard</h1>
            <p style={{ color: "var(--text2)", fontSize: 13, margin: "4px 0 0" }}>System overview and management</p>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ background: "var(--bg2)", borderBottom: "1px solid var(--border)", overflowX: "auto" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", display: "flex", gap: 0 }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: "16px 20px",
                border: "none",
                background: activeTab === tab.id ? "var(--bg)" : "transparent",
                color: activeTab === tab.id ? "var(--text)" : "var(--text2)",
                borderBottom: activeTab === tab.id ? "2px solid var(--amber)" : "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: activeTab === tab.id ? 600 : 400,
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "32px 24px" }}>
        {activeTab === "dashboard" && <DashboardTab restaurants={restaurants} owners={owners} users={users} riders={riders} />}
        {activeTab === "restaurants" && <RestaurantsTab restaurants={restaurants} owners={owners} loading={loading} error={error} onEdit={() => openModal("restaurant")} onAssignOwner={handleAssignOwner} onRemoveOwner={handleRemoveOwner} />}
        {activeTab === "owners" && <OwnersTab owners={owners} onAdd={() => openModal("owner")} onEdit={(item) => openModal("owner", item)} onDelete={(id) => handleDelete("owner", id)} />}
        {activeTab === "users" && <UsersTab users={users} onAdd={() => openModal("user")} onEdit={(item) => openModal("user", item)} onDelete={(id) => handleDelete("user", id)} />}
        {activeTab === "riders" && <RidersTab riders={riders} onAdd={() => openModal("rider")} onEdit={(item) => openModal("rider", item)} onDelete={(id) => handleDelete("rider", id)} />}
        {activeTab === "payments" && <PaymentsTab users={users} restaurants={restaurants} riders={riders} />}
        {activeTab === "reports" && <ReportsTab restaurants={restaurants} users={users} orders={[]} />}
      </div>

      {/* Modal */}
      {showModal && (
        <Modal
          type={modalType}
          data={formData}
          isEditing={editingId !== null}
          onSave={handleSave}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

// Dashboard Tab
function DashboardTab({ restaurants, owners, users, riders }) {
  const stats = [
    { label: "Total Restaurants", value: restaurants.length, icon: "🏪", color: "var(--amber)" },
    { label: "Menu Items", value: restaurants.reduce((s, r) => s + (r.items?.length || 0), 0), icon: "🍽️", color: "var(--green)" },
    { label: "Active Owners", value: owners.length, icon: "👨‍💼", color: "#5b8dd9" },
    { label: "Total Users", value: users.length, icon: "👥", color: "#f5a623" },
    { label: "Active Riders", value: riders.length, icon: "🏍️", color: "#e63946" },
    { label: "Avg Rating", value: restaurants.length > 0 ? (restaurants.reduce((s, r) => s + (r.rating || 0), 0) / restaurants.length).toFixed(1) : "0.0", icon: "⭐", color: "#ffc107" },
  ];

  return (
    <div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, marginBottom: 24 }}>Dashboard Overview</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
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
    </div>
  );
}

// Restaurants Tab
function RestaurantsTab({ restaurants, owners, loading, error, onEdit, onAssignOwner, onRemoveOwner }) {
  const [assigningRestaurant, setAssigningRestaurant] = useState(null);
  const [selectedOwnerEmail, setSelectedOwnerEmail] = useState("");

  const handleAssignClick = (restaurantId, currentOwnerEmail) => {
    if (assigningRestaurant === restaurantId) {
      setAssigningRestaurant(null);
      setSelectedOwnerEmail("");
    } else {
      setAssigningRestaurant(restaurantId);
      setSelectedOwnerEmail(currentOwnerEmail || "");
    }
  };

  const handleAssignSubmit = (restaurantId) => {
    if (selectedOwnerEmail) {
      onAssignOwner(restaurantId, selectedOwnerEmail);
    }
    setAssigningRestaurant(null);
    setSelectedOwnerEmail("");
  };

  // Get unique owner emails from the owners list
  const ownerEmails = owners.filter(o => o.status === "active").map(o => o.email);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, margin: 0 }}>Restaurant Management</h2>
        <Btn size="sm">+ Add Restaurant</Btn>
      </div>
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
                {["Name", "Cuisine", "Owner Email", "Status", "Rating", "Items", "Actions"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {error ? (
                <tr>
                  <td colSpan="7" style={{ padding: "40px", textAlign: "center", color: "var(--red)" }}>
                    Error: {error}
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan="7" style={{ padding: "40px", textAlign: "center" }}>
                    Loading...
                  </td>
                </tr>
              ) : restaurants.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ padding: "40px", textAlign: "center", color: "var(--text2)" }}>
                    No restaurants found
                  </td>
                </tr>
              ) : (
                restaurants.map(r => (
                  <tr key={r.id} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.2s", cursor: "pointer" }} onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg3)"} onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "14px 20px" }}>{r.name}</td>
                    <td style={{ padding: "14px 20px" }}>{r.cuisine}</td>
                    <td style={{ padding: "14px 20px" }}>
                      {assigningRestaurant === r.id ? (
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <select
                            value={selectedOwnerEmail}
                            onChange={(e) => setSelectedOwnerEmail(e.target.value)}
                            style={{
                              padding: "6px 10px",
                              border: "1px solid var(--border)",
                              borderRadius: "var(--radius)",
                              background: "var(--bg2)",
                              color: "var(--text)",
                              fontSize: 13,
                              minWidth: 200,
                            }}
                          >
                            <option value="">Select owner...</option>
                            {ownerEmails.map(email => (
                              <option key={email} value={email}>{email}</option>
                            ))}
                          </select>
                          <Btn size="sm" onClick={() => handleAssignSubmit(r.id)}>Assign</Btn>
                          <Btn variant="ghost" size="sm" onClick={() => { setAssigningRestaurant(null); setSelectedOwnerEmail(""); }}>Cancel</Btn>
                        </div>
                      ) : r.ownerEmail ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={{ color: "var(--green)", fontSize: 13 }}>{r.ownerEmail}</span>
                          <Btn variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); onRemoveOwner(r.id); }}>Remove</Btn>
                        </div>
                      ) : (
                        <span style={{ color: "var(--text2)", fontSize: 13, fontStyle: "italic" }}>No owner assigned</span>
                      )}
                    </td>
                    <td style={{ padding: "14px 20px" }}>{r.isOpen ? "🟢 Open" : "🔴 Closed"}</td>
                    <td style={{ padding: "14px 20px" }}>⭐ {r.rating}</td>
                    <td style={{ padding: "14px 20px" }}>{r.items?.length || 0}</td>
                    <td style={{ padding: "14px 20px", display: "flex", gap: 8 }}>
                      <Btn variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); handleAssignClick(r.id, r.ownerEmail); }}>
                        {r.ownerEmail ? "Change Owner" : "Assign Owner"}
                      </Btn>
                      <Btn variant="ghost" size="sm" onClick={onEdit}>Edit</Btn>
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

// Owners Tab
function OwnersTab({ owners, onAdd, onEdit, onDelete }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, margin: 0 }}>Restaurant Owners Management</h2>
        <Btn size="sm" onClick={onAdd}>+ Add Owner</Btn>
      </div>
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        {owners.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text2)" }}>
            No owners found. Add your first owner account.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
                  {["Name", "Email", "Restaurant", "Status", "Actions"].map(h => (
                    <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {owners.map(owner => (
                  <tr key={owner.id} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "14px 20px" }}>{owner.name}</td>
                    <td style={{ padding: "14px 20px" }}>{owner.email}</td>
                    <td style={{ padding: "14px 20px" }}>{owner.restaurant || "N/A"}</td>
                    <td style={{ padding: "14px 20px" }}>{owner.status === "active" ? "🟢 Active" : "🔴 Inactive"}</td>
                    <td style={{ padding: "14px 20px", display: "flex", gap: 8 }}>
                      <Btn variant="ghost" size="sm" onClick={() => onEdit(owner)}>Edit</Btn>
                      <Btn variant="danger" size="sm" onClick={() => onDelete(owner.id)}>Delete</Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Users Tab
function UsersTab({ users, onAdd, onEdit, onDelete }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, margin: 0 }}>User Management</h2>
        <Btn size="sm" onClick={onAdd}>+ Add User</Btn>
      </div>
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        {users.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text2)" }}>
            No users found.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
                  {["Name", "Email", "Phone", "Status", "Orders", "Actions"].map(h => (
                    <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "14px 20px" }}>{user.name}</td>
                    <td style={{ padding: "14px 20px" }}>{user.email}</td>
                    <td style={{ padding: "14px 20px" }}>{user.phone || "N/A"}</td>
                    <td style={{ padding: "14px 20px" }}>{user.status === "active" ? "🟢 Active" : "🔴 Inactive"}</td>
                    <td style={{ padding: "14px 20px" }}>{user.orders || 0}</td>
                    <td style={{ padding: "14px 20px", display: "flex", gap: 8 }}>
                      <Btn variant="ghost" size="sm" onClick={() => onEdit(user)}>Edit</Btn>
                      <Btn variant="danger" size="sm" onClick={() => onDelete(user.id)}>Delete</Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Riders Tab
function RidersTab({ riders, onAdd, onEdit, onDelete }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, margin: 0 }}>Delivery Rider Management</h2>
        <Btn size="sm" onClick={onAdd}>+ Add Rider</Btn>
      </div>
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        {riders.length === 0 ? (
          <div style={{ padding: "40px", textAlign: "center", color: "var(--text2)" }}>
            No riders found. Add your first rider.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
                  {["Name", "Phone", "Vehicle", "Status", "Deliveries", "Rating", "Actions"].map(h => (
                    <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {riders.map(rider => (
                  <tr key={rider.id} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "14px 20px" }}>{rider.name}</td>
                    <td style={{ padding: "14px 20px" }}>{rider.phone}</td>
                    <td style={{ padding: "14px 20px" }}>{rider.vehicle || "N/A"}</td>
                    <td style={{ padding: "14px 20px" }}>{rider.status === "active" ? "🟢 Active" : "🔴 Inactive"}</td>
                    <td style={{ padding: "14px 20px" }}>{rider.deliveries || 0}</td>
                    <td style={{ padding: "14px 20px" }}>⭐ {rider.rating || "N/A"}</td>
                    <td style={{ padding: "14px 20px", display: "flex", gap: 8 }}>
                      <Btn variant="ghost" size="sm" onClick={() => onEdit(rider)}>Edit</Btn>
                      <Btn variant="danger" size="sm" onClick={() => onDelete(rider.id)}>Delete</Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Payments Tab
function PaymentsTab({ users, restaurants, riders }) {
  const [paymentFilter, setPaymentFilter] = useState("all");

  const userPayments = users.map(u => ({
    type: "User",
    name: u.name,
    email: u.email,
    amount: Math.floor(Math.random() * 5000),
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    status: Math.random() > 0.3 ? "Paid" : "Pending",
  }));

  const restaurantPayments = restaurants.map(r => ({
    type: "Restaurant",
    name: r.name,
    email: r.email || "owner@restaurant.com",
    amount: Math.floor(Math.random() * 50000),
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    status: Math.random() > 0.2 ? "Paid" : "Pending",
  }));

  const riderPayments = riders.map(r => ({
    type: "Rider",
    name: r.name,
    email: r.email || "rider@delivery.com",
    amount: Math.floor(Math.random() * 20000),
    date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
    status: Math.random() > 0.1 ? "Paid" : "Pending",
  }));

  const allPayments = [...userPayments, ...restaurantPayments, ...riderPayments];
  const filtered = paymentFilter === "all" ? allPayments : allPayments.filter(p => p.type === paymentFilter);

  return (
    <div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, marginBottom: 24 }}>Payment Management</h2>
      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        {["all", "User", "Restaurant", "Rider"].map(f => (
          <Btn
            key={f}
            variant={paymentFilter === f ? "primary" : "ghost"}
            size="sm"
            onClick={() => setPaymentFilter(f)}
          >
            {f === "all" ? "All Payments" : f}
          </Btn>
        ))}
      </div>
      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
                {["Type", "Name", "Amount", "Date", "Status"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: "40px", textAlign: "center", color: "var(--text2)" }}>
                    No payments found.
                  </td>
                </tr>
              ) : (
                filtered.map((p, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                    <td style={{ padding: "14px 20px" }}>{p.type}</td>
                    <td style={{ padding: "14px 20px" }}>{p.name}</td>
                    <td style={{ padding: "14px 20px", fontWeight: 600 }}>₹{p.amount.toLocaleString()}</td>
                    <td style={{ padding: "14px 20px" }}>{p.date}</td>
                    <td style={{ padding: "14px 20px" }}>
                      <Badge variant={p.status === "Paid" ? "success" : "warning"}>{p.status}</Badge>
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

// Reports Tab
function ReportsTab({ restaurants, users, orders }) {
  const [reportType, setReportType] = useState("monthly");

  const monthlyStats = {
    totalRevenue: restaurants.reduce((s, r) => s + Math.floor(Math.random() * 100000), 0),
    totalOrders: Math.floor(Math.random() * 5000),
    totalUsers: users.length,
    avgOrderValue: Math.floor(Math.random() * 500),
  };

  const monthlyData = [
    { month: "Jan", orders: 1200, revenue: 45000, users: 450 },
    { month: "Feb", orders: 1400, revenue: 52000, users: 520 },
    { month: "Mar", orders: 1600, revenue: 58000, users: 620 },
    { month: "Apr", orders: 1800, revenue: 65000, users: 750 },
  ];

  return (
    <div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, marginBottom: 24 }}>Monthly Reports</h2>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "20px 24px" }}>
          <div style={{ fontSize: 14, color: "var(--text2)", marginBottom: 8 }}>Total Revenue</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--green)", fontFamily: "'Playfair Display', serif" }}>₹{monthlyStats.totalRevenue.toLocaleString()}</div>
        </div>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "20px 24px" }}>
          <div style={{ fontSize: 14, color: "var(--text2)", marginBottom: 8 }}>Total Orders</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#5b8dd9", fontFamily: "'Playfair Display', serif" }}>{monthlyStats.totalOrders}</div>
        </div>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "20px 24px" }}>
          <div style={{ fontSize: 14, color: "var(--text2)", marginBottom: 8 }}>Active Users</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#f5a623", fontFamily: "'Playfair Display', serif" }}>{monthlyStats.totalUsers}</div>
        </div>
        <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "20px 24px" }}>
          <div style={{ fontSize: 14, color: "var(--text2)", marginBottom: 8 }}>Avg Order Value</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "var(--amber)", fontFamily: "'Playfair Display', serif" }}>₹{monthlyStats.avgOrderValue}</div>
        </div>
      </div>

      <div style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", overflow: "hidden" }}>
        <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)" }}>
          <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, margin: 0 }}>Monthly Trends</h3>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "var(--bg3)", borderBottom: "1px solid var(--border)" }}>
                {["Month", "Orders", "Revenue", "Users"].map(h => (
                  <th key={h} style={{ padding: "12px 20px", textAlign: "left", fontSize: 12, color: "var(--text3)", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {monthlyData.map((row, i) => (
                <tr key={i} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "14px 20px" }}>{row.month}</td>
                  <td style={{ padding: "14px 20px" }}>{row.orders}</td>
                  <td style={{ padding: "14px 20px", fontWeight: 600, color: "var(--green)" }}>₹{row.revenue.toLocaleString()}</td>
                  <td style={{ padding: "14px 20px" }}>{row.users}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Modal Component
function Modal({ type, data, isEditing, onSave, onClose }) {
  const [formData, setFormData] = useState(data || {});

  const handleInputChange = (e) => {
    const { name, value, type: inputType } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: inputType === 'checkbox' ? e.target.checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const getFormFields = () => {
    switch (type) {
      case "owner":
        return [
          { name: "name", label: "Name", type: "text", placeholder: "Owner Name" },
          { name: "email", label: "Email", type: "email", placeholder: "owner@restaurant.com" },
          { name: "phone", label: "Phone", type: "tel", placeholder: "+91 98765 43210" },
          { name: "restaurant", label: "Restaurant Name", type: "text", placeholder: "Restaurant Name" },
          { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
        ];
      case "user":
        return [
          { name: "name", label: "Name", type: "text", placeholder: "User Name" },
          { name: "email", label: "Email", type: "email", placeholder: "user@email.com" },
          { name: "phone", label: "Phone", type: "tel", placeholder: "+91 98765 43210" },
          { name: "orders", label: "Total Orders", type: "number", placeholder: "0" },
          { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
        ];
      case "rider":
        return [
          { name: "name", label: "Name", type: "text", placeholder: "Rider Name" },
          { name: "phone", label: "Phone", type: "tel", placeholder: "+91 98765 43210" },
          { name: "email", label: "Email", type: "email", placeholder: "rider@delivery.com" },
          { name: "vehicle", label: "Vehicle", type: "text", placeholder: "Bike/Car" },
          { name: "deliveries", label: "Total Deliveries", type: "number", placeholder: "0" },
          { name: "rating", label: "Rating", type: "number", placeholder: "4.5", step: "0.1" },
          { name: "status", label: "Status", type: "select", options: ["active", "inactive"] },
        ];
      default:
        return [];
    }
  };

  const fields = getFormFields();

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20
    }}>
      <div style={{
        background: "var(--bg)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "32px", maxWidth: 500, width: "100%", maxHeight: "90vh", overflowY: "auto"
      }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, marginBottom: 24, margin: 0 }}>
          {isEditing ? `Edit ${type}` : `Add New ${type}`}
        </h2>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {fields.map(field => (
            <div key={field.name}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 500, marginBottom: 6, color: "var(--text2)" }}>
                {field.label}
              </label>
              {field.type === "select" ? (
                <select
                  name={field.name}
                  value={formData[field.name] || ""}
                  onChange={handleInputChange}
                  style={{
                    width: "100%", padding: "8px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius)",
                    background: "var(--bg2)", color: "var(--text)", fontSize: 14
                  }}
                >
                  <option value="">Select {field.label}</option>
                  {field.options?.map(opt => (
                    <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  placeholder={field.placeholder}
                  value={formData[field.name] || ""}
                  onChange={handleInputChange}
                  step={field.step}
                  style={{
                    width: "100%", padding: "8px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius)",
                    background: "var(--bg2)", color: "var(--text)", fontSize: 14, boxSizing: "border-box"
                  }}
                />
              )}
            </div>
          ))}

          <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
            <Btn type="submit" style={{ flex: 1 }}>Save</Btn>
            <Btn variant="ghost" type="button" onClick={onClose} style={{ flex: 1 }}>Cancel</Btn>
          </div>
        </form>
      </div>
    </div>
  );
}

function AccessDenied({ navigate }) {
  return (
    <div style={{ maxWidth: 500, margin: "80px auto", padding: 24, textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 20 }}>🚫</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, marginBottom: 12 }}>Access Denied</h2>
      <p style={{ color: "var(--text2)", marginBottom: 28 }}>You don't have permission to view this page.</p>
      <Btn onClick={() => navigate(`/`)}>Go Home</Btn>
    </div>
  );
}

