import React from 'react';
import PublicView from './PublicView';

export default function MobilePreview({ profile, links }) {
  return (
    <div style={{
      width: '320px',
      height: '650px',
      border: '12px solid #111',
      borderRadius: '40px',
      overflow: 'hidden',
      position: 'relative',
      boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
      background: 'var(--bg-color)'
    }}>
      {/* Notch */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: '50%',
        transform: 'translateX(-50%)',
        width: '120px',
        height: '25px',
        background: '#111',
        borderBottomLeftRadius: '16px',
        borderBottomRightRadius: '16px',
        zIndex: 10
      }}></div>

      {/* Internal Content (Scales down PublicView slightly or renders directly) */}
      <div style={{ height: '100%', overflowY: 'auto', paddingBottom: '2rem' }}>
        <PublicView profile={profile} links={links} isPreview={true} />
      </div>
    </div>
  );
}
