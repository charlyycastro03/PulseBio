import React, { useState } from 'react';
import { Plus, Trash2, GripVertical, Settings, Crown } from 'lucide-react';
import BillingModal from './BillingModal'; // We will create this next

export default function Builder({ profile, setProfile, links, setLinks }) {
  const [showBilling, setShowBilling] = useState(false);

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const addLink = () => {
    setLinks([...links, { id: Date.now().toString(), title: 'New Link', url: '', icon: 'Link', animation: 'none' }]);
  };

  const updateLink = (id, field, value) => {
    setLinks(links.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  const removeLink = (id) => {
    setLinks(links.filter(l => l.id !== id));
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Dashboard</h1>
        {!profile.isPro && (
          <button onClick={() => setShowBilling(true)} className="btn" style={{ background: 'linear-gradient(45deg, #a855f7, #3b82f6)' }}>
            <Crown size={18} /> Upgrade to Pro
          </button>
        )}
      </div>

      <div className="glass" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Settings size={20} /> Profile Information
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Name / Title</label>
            <input name="title" value={profile.title} onChange={handleProfileChange} className="input-field" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Bio</label>
            <textarea name="bio" value={profile.bio} onChange={handleProfileChange} className="input-field" rows="3" />
          </div>
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Theme Preset</label>
            <select name="theme" value={profile.theme} onChange={handleProfileChange} className="input-field" style={{ background: 'var(--bg-color)' }}>
              <option value="slate">Slate Glass (Default)</option>
              <option value="aurora" disabled={!profile.isPro}>Aurora Glow (Pro)</option>
              <option value="cyber" disabled={!profile.isPro}>Neon Cyber (Pro)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="glass" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem' }}>Your Links</h3>
          <button onClick={addLink} className="btn btn-outline"><Plus size={18} /> Add Link</button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {links.map((link, index) => (
            <div key={link.id} className="glass" style={{ padding: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
              <GripVertical size={20} color="var(--text-muted)" style={{ cursor: 'grab' }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <input 
                  value={link.title} 
                  onChange={(e) => updateLink(link.id, 'title', e.target.value)} 
                  className="input-field" placeholder="Link Title" style={{ padding: '0.5rem' }} 
                />
                <input 
                  value={link.url} 
                  onChange={(e) => updateLink(link.id, 'url', e.target.value)} 
                  className="input-field" placeholder="URL (e.g. https://...)" style={{ padding: '0.5rem' }} 
                />
              </div>
              <div>
                <select value={link.animation} onChange={(e) => updateLink(link.id, 'animation', e.target.value)} className="input-field" style={{ padding: '0.5rem', width: '120px', background: 'var(--bg-color)' }}>
                  <option value="none">No Anim</option>
                  <option value="pulse">Pulse</option>
                  <option value="bounce">Bounce</option>
                  <option value="float">Float</option>
                </select>
              </div>
              <button onClick={() => removeLink(link.id)} className="btn btn-outline" style={{ padding: '0.5rem', color: '#ef4444', borderColor: 'transparent' }}>
                <Trash2 size={20} />
              </button>
            </div>
          ))}
          {links.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No links yet. Add one above!</p>}
        </div>
      </div>

      {showBilling && <BillingModal onClose={() => setShowBilling(false)} onUpgrade={() => {
        setProfile({...profile, isPro: true, theme: 'aurora'});
        setShowBilling(false);
      }} />}
    </div>
  );
}
