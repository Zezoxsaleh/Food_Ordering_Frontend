import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { useCart } from '../context/CartContext'
import Btn from '../components/Button'

export default function Checkout() {
  const { placeOrder, user } = useApp();
  const { cart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.name || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [phone, setPhone] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (cart.length === 0) {
      navigate('/cart');
    }
  }, [user, cart, navigate]);

  const handleSubmit = () => {
    setError('');
    if (!fullName || !address || !city || !zip || !phone) {
      setError('Please complete the shipping details.');
      return;
    }
    if (!cardNumber || !expiry || !cvv) {
      setError('Please complete the payment information.');
      return;
    }

    placeOrder(cart, cartTotal, {
      fullName,
      address,
      city,
      zip,
      phone,
      paymentMethod: 'Card',
      cardNumber: cardNumber.replace(/\s+/g, '').slice(-4),
    }).then(() => {
      clearCart(); // Clear cart after successful order
    }).catch((error) => {
      setError(error.message || 'Failed to place order. Please try again.');
    });
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px', animation: 'fadeUp 0.5s ease' }}>
      <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, marginBottom: 24 }}>Checkout</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24 }}>
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
          <h2 style={{ marginBottom: 18, fontFamily: "'Playfair Display', serif", fontSize: 20 }}>Shipping Details</h2>
          <div style={{ display: 'grid', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
              Full Name
              <input value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" style={inputStyle} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
              Address
              <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Street address" style={inputStyle} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
                City
                <input value={city} onChange={e => setCity(e.target.value)} placeholder="City" style={inputStyle} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
                ZIP Code
                <input value={zip} onChange={e => setZip(e.target.value)} placeholder="Postal code" style={inputStyle} />
              </label>
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
              Phone
              <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone number" style={inputStyle} />
            </label>
          </div>

          <h2 style={{ margin: '32px 0 18px', fontFamily: "'Playfair Display', serif", fontSize: 20 }}>Payment Info</h2>
          <div style={{ display: 'grid', gap: 14 }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
              Card Number
              <input value={cardNumber} onChange={e => setCardNumber(e.target.value)} placeholder="1234 5678 9012 3456" style={inputStyle} />
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
                Expiry
                <input value={expiry} onChange={e => setExpiry(e.target.value)} placeholder="MM/YY" style={inputStyle} />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13, color: 'var(--text2)' }}>
                CVV
                <input value={cvv} onChange={e => setCvv(e.target.value)} placeholder="123" style={inputStyle} />
              </label>
            </div>
          </div>

          {error && <div style={{ marginTop: 24, color: '#f87171', background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 10, padding: '12px 16px' }}>{error}</div>}

          <Btn onClick={handleSubmit} size="lg" style={{ width: '100%', marginTop: 24 }}>
            Confirm Payment & Place Order
          </Btn>
        </div>

        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: 24 }}>
          <h2 style={{ marginBottom: 18, fontFamily: "'Playfair Display', serif", fontSize: 20 }}>Order Summary</h2>
          <div style={{ display: 'grid', gap: 12 }}>
            {cart.map(item => (
              <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                <span>{item.name} ×{item.qty}</span>
                <span style={{ color: 'var(--amber)', fontWeight: 700 }}>{item.price * item.qty} EGP</span>
              </div>
            ))}
          </div>
          <div style={{ height: 1, background: 'var(--border)', margin: '22px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, marginBottom: 6 }}>
            <span>Total</span>
            <span style={{ color: 'var(--amber)' }}>{cartTotal} EGP</span>
          </div>
          <div style={{ color: 'var(--text2)', fontSize: 14 }}>Delivery fee is free for your order.</div>
        </div>
      </div>
    </div>
  )
}

const inputStyle = {
  width: '100%',
  background: 'var(--bg3)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '12px 14px',
  color: 'var(--text)',
  outline: 'none',
  fontSize: 14,
}
