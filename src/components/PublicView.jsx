import React from 'react';
import { ExternalLink, Coffee, Heart } from 'lucide-react';

export default function PublicView({ profile, links, isPreview = false }) {
  const containerStyle = isPreview ? { padding: '3rem 1.5rem 1.5rem' } : { maxWidth: '600px', margin: '0 auto', padding: '4rem 2rem', minHeight: '100vh' };

  return (
    <div style={containerStyle}>
      {/* Profile Header */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', marginBottom: '2rem' }}>
        <img 
          src={profile.avatar || 'https://api.dicebear.com/7.x/avataaars/svg?seed=fallback'} 
          alt={profile.title} 
          style={{ width: '96px', height: '96px', borderRadius: '50%', marginBottom: '1rem', border: '3px solid var(--accent-color)' }}
        />
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>{profile.title}</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.5' }}>{profile.bio}</p>
      </div>

      {/* Links List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        {links.map((link) => {
          // Map animation string to CSS class
          const animClass = link.animation !== 'none' ? `animate-${link.animation}-link` : '';
          
          return (
            <a 
              key={link.id} 
              href={link.url || '#'} 
              target={link.url ? "_blank" : "_self"}
              rel="noopener noreferrer"
              className={`glass ${animClass}`}
              style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'center', 
                padding: '1.25rem', textDecoration: 'none', color: 'var(--text-color)',
                position: 'relative', overflow: 'hidden', fontWeight: '500'
              }}
            >
              <span style={{ position: 'relative', zIndex: 2 }}>{link.title}</span>
            </a>
          );
        })}
      </div>

      {/* Payment / Tip Widget */}
      {profile.tipJarEnabled && (
        <div className="glass" style={{ padding: '1.5rem', textAlign: 'center', background: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.3)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Coffee size={18} color="var(--success-color)" /> Buy me a coffee
          </h3>
          <button className="btn" style={{ width: '100%', background: 'var(--success-color)' }}>
            Support ${profile.tipAmount}
          </button>
        </div>
      )}

      {/* Branding / Watermark */}
      {!profile.isPro && (
        <div style={{ textAlign: 'center', marginTop: '3rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          <a href="#" style={{ color: 'inherit', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.25rem' }}>
            Powered by <strong style={{ color: 'var(--text-color)' }}>PulseBio</strong> <Heart size={12} color="var(--accent-color)" />
          </a>
        </div>
      )}
    </div>
  );
}
