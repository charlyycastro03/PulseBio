import React, { useState } from 'react';
import { X, Check, CreditCard, Lock } from 'lucide-react';

export default function BillingModal({ onClose, onUpgrade }) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleCheckout = (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulate API call to Stripe
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        onUpgrade();
      }, 1500);
    }, 2000);
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
    }}>
      <div className="glass" style={{ width: '450px', background: 'var(--bg-color)', padding: '2rem', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <X size={24} />
        </button>

        {!success ? (
          <>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem', background: 'linear-gradient(45deg, #a855f7, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                Upgrade to Pulse Pro
              </h2>
              <p style={{ color: 'var(--text-muted)' }}>Unlock premium themes and analytics.</p>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 'bold' }}>Pro Subscription (Monthly)</span>
                <span style={{ fontWeight: 'bold' }}>$9.00</span>
              </div>
              <ul style={{ color: 'var(--text-muted)', fontSize: '0.9rem', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Check size={14} color="var(--success-color)" /> Aurora & Cyber Themes</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Check size={14} color="var(--success-color)" /> Remove Watermark</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Check size={14} color="var(--success-color)" /> Advanced Analytics</li>
              </ul>
            </div>

            <form onSubmit={handleCheckout}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Card Number (Mock)</label>
                <div style={{ position: 'relative' }}>
                  <CreditCard size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" required placeholder="4242 4242 4242 4242" className="input-field" style={{ paddingLeft: '3rem' }} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Expiry</label>
                  <input type="text" required placeholder="MM/YY" className="input-field" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>CVC</label>
                  <input type="text" required placeholder="123" className="input-field" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn" style={{ width: '100%', background: 'var(--success-color)', fontSize: '1.1rem' }}>
                {loading ? 'Processing...' : <><Lock size={18} /> Pay $9.00</>}
              </button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <div style={{ width: '64px', height: '64px', background: 'var(--success-color)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <Check size={32} color="white" />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>Payment Successful!</h2>
            <p style={{ color: 'var(--text-muted)' }}>Welcome to Pulse Pro. Unlocking features...</p>
          </div>
        )}
      </div>
    </div>
  );
}
