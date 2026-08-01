import React, { useRef, useState } from 'react';

interface MagnetProps {
  children: React.ReactNode;
  className?: string;
  padding?: number;
  strength?: number;
}

export const Magnet: React.FC<MagnetProps> = ({ 
  children, 
  className = '', 
  padding = 50,
  strength = 3 
}) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;

    const { clientX, clientY } = e;
    const { top, left, width, height } = ref.current.getBoundingClientRect();
    
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    
    // Calculate distance from center
    const distX = clientX - centerX;
    const distY = clientY - centerY;
    
    // Only apply effect if within padding range (active area)
    if (Math.abs(distX) < (width / 2 + padding) && Math.abs(distY) < (height / 2 + padding)) {
        setPosition({ 
            x: distX / strength, 
            y: distY / strength 
        });
    } else {
        setPosition({ x: 0, y: 0 });
    }
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <div
      ref={ref}
      className={`${className} transition-transform duration-200 ease-out`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ 
        transform: `translate(${position.x}px, ${position.y}px)` 
      }}
    >
      {children}
    </div>
  );
};

export default Magnet;