
import React, { useRef, useCallback } from 'react';
import './ProfileCard.css';

interface ProfileCardProps {
  avatarUrl: string;
  className?: string;
  enableTilt?: boolean;
  miniAvatarUrl?: string;
  name?: string;
  title?: string;
  handle?: string;
  status?: string;
  contactText?: string;
  showUserInfo?: boolean;
  onContactClick?: () => void;
  // Legacy props
  iconUrl?: string;
  grainUrl?: string;
  innerGradient?: string;
  behindGlowEnabled?: boolean;
  behindGlowColor?: string;
  behindGlowSize?: string;
  enableMobileTilt?: boolean;
  mobileTiltSensitivity?: number;
}

const ProfileCardComponent: React.FC<ProfileCardProps> = ({
  avatarUrl,
  className = '',
  enableTilt = true,
  miniAvatarUrl,
  name = 'Ryan Dube',
  title = 'Offensive Security & Penetration Testing',
  handle = 'ryxvoid',
  status = 'Online',
  contactText = 'Contact Me',
  showUserInfo = true,
  onContactClick,
  behindGlowEnabled = true,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (!enableTilt || !wrapperRef.current) return;

    const { left, top, width, height } = wrapperRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;

    // Center-based coordinates (-1 to 1)
    const cx = (x / width) * 2 - 1;
    const cy = (y / height) * 2 - 1;

    // Tilt calculations (Max 10 degrees)
    const rotateX = cy * -10;
    const rotateY = cx * 10;

    const wrapper = wrapperRef.current;
    wrapper.style.setProperty('--rx', `${rotateX}deg`);
    wrapper.style.setProperty('--ry', `${rotateY}deg`);
    
    // Shine position (percentage 0-100)
    wrapper.style.setProperty('--mx', `${(x / width) * 100}%`);
    wrapper.style.setProperty('--my', `${(y / height) * 100}%`);
    
    // Activate shine
    wrapper.style.setProperty('--opacity', '1');
  }, [enableTilt]);

  const handleLeave = useCallback(() => {
    if (!wrapperRef.current) return;
    const wrapper = wrapperRef.current;
    
    // Reset to flat
    wrapper.style.setProperty('--rx', '0deg');
    wrapper.style.setProperty('--ry', '0deg');
    // Hide shine
    wrapper.style.setProperty('--opacity', '0');
  }, []);

  return (
    <div 
        ref={wrapperRef}
        className={`pc-wrapper ${className}`}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
    >
      {behindGlowEnabled && <div className="pc-glow-back" />}

      <div className="pc-card">
        {/* BACKGROUND LAYERS */}
        <div className="pc-bg-gradient" />
        <div className="pc-bg-noise" />
        <div className="pc-bg-glyphs">
            <div className="pc-glyph pc-glyph-1" />
            <div className="pc-glyph pc-glyph-2" />
        </div>

        {/* IMAGE CONTENT */}
        <div className="pc-image-container">
            <img src={avatarUrl} alt={name} className="pc-image-grayscale" />
            <div className="pc-image-tint" />
            <div className="pc-image-mask" />
        </div>

        {/* TEXT CONTENT */}
        <div className="pc-content">
            <div className="pc-spacer"></div>

            {showUserInfo && (
                <div className="pc-pill">
                    <div className="pc-pill-inner">
                        <div className="pc-pill-left">
                            <div className="pc-mini-avatar">
                                <img src={miniAvatarUrl || avatarUrl} alt="avatar" />
                            </div>
                            <div className="pc-user-info">
                                <span className="pc-handle">@{handle?.replace('@','')}</span>
                                <span className="pc-status">{status}</span>
                            </div>
                        </div>
                        <button className="pc-btn" onClick={onContactClick}>
                            {contactText}
                        </button>
                    </div>
                </div>
            )}

            <div className="pc-header">
                <h2>{name}</h2>
                <p>{title}</p>
            </div>
        </div>

        {/* SHINE OVERLAYS */}
        <div className="pc-shine" />
        <div className="pc-border-glow" />
      </div>
    </div>
  );
};

export default React.memo(ProfileCardComponent);
