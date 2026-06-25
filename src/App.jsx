import { useState, useEffect } from 'react';
import Builder from './components/Builder';
import MobilePreview from './components/MobilePreview';
import PublicView from './components/PublicView';
import { LayoutDashboard, ExternalLink, CloudLightning, Loader2 } from 'lucide-react';
import './index.css';

// Configura la URL de tu Cloudflare Worker
const BACKEND_URL = 'https://purple-lake-2127.charlyycastro03.workers.dev';

function App() {
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' or 'public'
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(''); // 'success', 'error', ''
  
  // App State
  const [profile, setProfile] = useState({
    username: 'kodratech',
    title: 'Kodra Tech',
    bio: 'Software Engineer & Creator. Building the future.',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=kodra',
    theme: 'slate', // slate, aurora, cyber
    isPro: false,
    tipJarEnabled: true,
    tipAmount: 5,
  });

  const [links, setLinks] = useState([
    { id: '1', title: 'My Portfolio', url: 'https://github.com/charlyycastro03', icon: 'Globe', animation: 'none' },
    { id: '2', title: 'Follow me on X', url: '#', icon: 'Twitter', animation: 'pulse' },
  ]);

  // Cargar datos desde el Backend al arrancar
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(`${BACKEND_URL}/api/profile/${profile.username}`);
        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            setProfile(prev => ({
              ...prev,
              title: data.profile.title || prev.title,
              bio: data.profile.bio || prev.bio,
              theme: data.profile.theme || prev.theme,
              isPro: Boolean(data.profile.is_pro),
            }));
          }
          if (data.links && data.links.length > 0) {
            setLinks(data.links.map(l => ({
              id: l.id,
              title: l.title,
              url: l.url,
              animation: l.animation || 'none',
            })));
          }
        }
      } catch (err) {
        console.warn("No se pudo conectar al Backend. Cargando desde LocalStorage local...", err);
        const savedProfile = localStorage.getItem('pulsebio_profile');
        const savedLinks = localStorage.getItem('pulsebio_links');
        if (savedProfile) setProfile(JSON.parse(savedProfile));
        if (savedLinks) setLinks(JSON.parse(savedLinks));
      }
    }
    loadData();
  }, []);

  // Actualizar tema visual global al cambiarlo
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', profile.theme);
  }, [profile.theme]);

  // Guardar datos en el Cloudflare Worker (Base de datos D1)
  const saveToBackend = async (updatedProfile = profile, updatedLinks = links) => {
    setSaving(true);
    setSaveStatus('');
    try {
      const res = await fetch(`${BACKEND_URL}/api/profile/${updatedProfile.username}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: updatedProfile, links: updatedLinks }),
      });
      
      if (res.ok) {
        setSaveStatus('success');
        localStorage.setItem('pulsebio_profile', JSON.stringify(updatedProfile));
        localStorage.setItem('pulsebio_links', JSON.stringify(updatedLinks));
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      console.error("Error al guardar en base de datos:", err);
      setSaveStatus('error');
    } finally {
      setSaving(false);
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  if (viewMode === 'public') {
    return (
      <div className="min-h-screen">
        <button 
          onClick={() => setViewMode('dashboard')}
          className="btn glass" 
          style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 50 }}>
          <LayoutDashboard size={18}/> Back to Dashboard
        </button>
        <PublicView profile={profile} links={links} />
      </div>
    );
  }

  return (
    <div className="dashboard-layout" style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      {/* Sidebar Nav */}
      <aside className="glass" style={{ width: '250px', borderRight: '1px solid var(--card-border)', display: 'flex', flexDirection: 'column', padding: '1.5rem', borderRadius: 0, borderLeft: 'none', borderTop: 'none', borderBottom: 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
          <div style={{ width: '32px', height: '32px', background: 'var(--accent-color)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center' }}>
            <CloudLightning size={16} color="white" />
          </div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>PulseBio</h2>
        </div>
        
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div className="nav-item active" style={{ padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.1)', borderRadius: '8px', cursor: 'pointer' }}>Dashboard</div>
          <div className="nav-item" style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Analytics</div>
          <div className="nav-item" style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)', cursor: 'pointer' }}>Settings</div>
          {profile.isPro && <div className="nav-item" style={{ padding: '0.75rem 1rem', color: 'var(--success-color)', fontWeight: 'bold', cursor: 'pointer' }}>Pro Member ✨</div>}
        </nav>

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button 
            disabled={saving} 
            onClick={() => saveToBackend(profile, links)} 
            className="btn" 
            style={{ width: '100%', background: saveStatus === 'success' ? 'var(--success-color)' : 'var(--accent-color)' }}
          >
            {saving ? <Loader2 className="animate-spin" size={18} /> : null}
            {saveStatus === 'success' ? 'Changes Saved! ✓' : saveStatus === 'error' ? 'Error Saving ✕' : 'Save to Cloud ☁'}
          </button>
          
          <button onClick={() => setViewMode('public')} className="btn btn-outline" style={{ width: '100%' }}>
            <ExternalLink size={18}/> View Live Page
          </button>
        </div>
      </aside>

      {/* Main Editor Area */}
      <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>
        <Builder 
          profile={profile} 
          setProfile={setProfile} 
          links={links} 
          setLinks={setLinks} 
          onSave={saveToBackend} 
        />
      </main>

      {/* Right Side Preview */}
      <aside style={{ width: '400px', background: 'rgba(0,0,0,0.2)', borderLeft: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <MobilePreview profile={profile} links={links} />
      </aside>
    </div>
  );
}

export default App;
