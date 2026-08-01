
import React, { useRef, useEffect } from 'react';
import { Renderer, Program, Mesh, Triangle, Color, Vec2 } from 'ogl';
import './LightPillar.css';

interface LightPillarProps {
  topColor?: string;
  bottomColor?: string;
  intensity?: number;
  rotationSpeed?: number;
  interactive?: boolean;
  className?: string;
  glowAmount?: number;
  pillarWidth?: number;
  pillarHeight?: number;
  noiseIntensity?: number;
  mixBlendMode?: React.CSSProperties['mixBlendMode'];
  pillarRotation?: number;
}

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uTopColor;
uniform vec3 uBottomColor;
uniform float uIntensity;
uniform bool uInteractive;
uniform float uGlowAmount;
uniform float uPillarWidth;
uniform float uPillarHeight;
uniform float uNoiseIntensity;
uniform float uPillarRotation;
varying vec2 vUv;

const float PI = 3.141592653589793;
const float EPSILON = 0.001;
const float E = 2.71828182845904523536;
const float HALF = 0.5;

mat2 rot(float angle) {
  float s = sin(angle);
  float c = cos(angle);
  return mat2(c, -s, s, c);
}

// Procedural noise function
float noise(vec2 coord) {
  float G = E;
  vec2 r = (G * sin(G * coord));
  return fract(r.x * r.y * (1.0 + coord.x));
}

// Polyfill for tanh (not available in GLSL ES 1.00)
vec3 tanh_poly(vec3 x) {
  vec3 e2x = exp(2.0 * x);
  return (e2x - vec3(1.0)) / (e2x + vec3(1.0));
}

// Apply layered wave deformation to position
vec3 applyWaveDeformation(vec3 pos, float timeOffset) {
  float frequency = 1.0;
  float amplitude = 1.0;
  vec3 deformed = pos;
  
  for(float i = 0.0; i < 4.0; i++) {
    deformed.xz *= rot(0.4);
    float phase = timeOffset * i * 2.0;
    vec3 oscillation = cos(deformed.zxy * frequency - phase);
    deformed += oscillation * amplitude;
    frequency *= 2.0;
    amplitude *= HALF;
  }
  return deformed;
}

// Polynomial smooth blending between two values
float blendMin(float a, float b, float k) {
  float scaledK = k * 4.0;
  float h = max(scaledK - abs(a - b), 0.0);
  return min(a, b) - h * h * 0.25 / scaledK;
}

float blendMax(float a, float b, float k) {
  return -blendMin(-a, -b, k);
}

void main() {
  vec2 fragCoord = vUv * uResolution;
  vec2 uv = (fragCoord * 2.0 - uResolution) / uResolution.y;
  
  // Apply 2D rotation to UV coordinates
  float rotAngle = uPillarRotation * PI / 180.0;
  uv *= rot(rotAngle);

  vec3 origin = vec3(0.0, 0.0, -10.0);
  vec3 direction = normalize(vec3(uv, 1.0));

  float maxDepth = 50.0;
  float depth = 0.1;

  mat2 rotX = rot(uTime * 0.3);
  if(uInteractive && length(uMouse) > 0.0) {
    rotX = rot(uMouse.x * PI * 2.0);
  }

  vec3 color = vec3(0.0);
  
  // Reduced loop iterations for better compatibility
  for(float i = 0.0; i < 60.0; i++) {
    vec3 pos = origin + direction * depth;
    pos.xz *= rotX;

    // Apply vertical scaling and wave deformation
    vec3 deformed = pos;
    deformed.y *= uPillarHeight;
    deformed = applyWaveDeformation(deformed + vec3(0.0, uTime, 0.0), uTime);
    
    // Calculate distance field using cosine pattern
    vec2 cosinePair = cos(deformed.xz);
    float fieldDistance = length(cosinePair) - 0.2;
    
    // Radial boundary constraint
    float radialBound = length(pos.xz) - uPillarWidth;
    fieldDistance = blendMax(radialBound, fieldDistance, 1.0);
    fieldDistance = abs(fieldDistance) * 0.15 + 0.01;

    vec3 gradient = mix(uBottomColor, uTopColor, smoothstep(15.0, -15.0, pos.y));
    color += gradient * pow(1.0 / fieldDistance, 1.0);

    if(fieldDistance < EPSILON || depth > maxDepth) break;
    depth += fieldDistance;
  }

  // Normalize by pillar width to maintain consistent glow regardless of size
  float widthNormalization = uPillarWidth / 3.0;
  // Use polyfill instead of tanh
  color = tanh_poly(color * uGlowAmount / widthNormalization);
  
  // Add noise postprocessing
  float rnd = noise(gl_FragCoord.xy);
  color -= rnd / 15.0 * uNoiseIntensity;
  
  gl_FragColor = vec4(color * uIntensity, 1.0);
}
`;

const LightPillar: React.FC<LightPillarProps> = ({
  topColor = '#5227FF',
  bottomColor = '#FF9FFC',
  intensity = 1.0,
  rotationSpeed = 0.3,
  interactive = false,
  className = '',
  glowAmount = 0.005,
  pillarWidth = 3.0,
  pillarHeight = 0.4,
  noiseIntensity = 0.5,
  mixBlendMode = 'screen',
  pillarRotation = 0
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    const renderer = new Renderer({ 
      alpha: true,
      dpr: Math.min(window.devicePixelRatio, 2),
      // Attempt to force WebGL 2 if available, though OGL tries this by default.
      // If it fails to compile the shader due to syntax, it will warn in console.
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);

    container.appendChild(gl.canvas);

    const geometry = new Triangle(gl);

    const program = new Program(gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new Vec2(gl.canvas.width, gl.canvas.height) },
        uMouse: { value: new Vec2(0, 0) },
        uTopColor: { value: new Color(topColor) },
        uBottomColor: { value: new Color(bottomColor) },
        uIntensity: { value: intensity },
        uInteractive: { value: interactive },
        uGlowAmount: { value: glowAmount },
        uPillarWidth: { value: pillarWidth },
        uPillarHeight: { value: pillarHeight },
        uNoiseIntensity: { value: noiseIntensity },
        uPillarRotation: { value: pillarRotation }
      },
      transparent: true,
      depthTest: false,
      depthWrite: false
    });

    const mesh = new Mesh(gl, { geometry, program });

    // Event Handlers
    let resizeTimeout: number;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(() => {
        if (!container) return;
        const width = container.clientWidth;
        const height = container.clientHeight;
        renderer.setSize(width, height);
        program.uniforms.uResolution.value.set(width, height);
      }, 100);
    };

    let mouseTimeout: number;
    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      // Throttle mouse updates
      if (mouseTimeout) return;
      mouseTimeout = window.setTimeout(() => { mouseTimeout = 0; }, 16);

      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      program.uniforms.uMouse.value.set(x, y);
    };

    window.addEventListener('resize', handleResize);
    if (interactive) {
      container.addEventListener('mousemove', handleMouseMove);
    }
    
    // Initial size
    handleResize();

    // Animation Loop
    let lastTime = performance.now();
    let time = 0;
    
    const update = (t: number) => {
      const dt = t - lastTime;
      lastTime = t;
      
      // Fixed time step for rotation
      time += 0.016 * rotationSpeed; 
      
      program.uniforms.uTime.value = time;
      renderer.render({ scene: mesh });
      rafRef.current = requestAnimationFrame(update);
    };
    rafRef.current = requestAnimationFrame(update);

    return () => {
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousemove', handleMouseMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (container.contains(gl.canvas)) container.removeChild(gl.canvas);
      
      // Clean up OGL resources
      const ext = gl.getExtension('WEBGL_lose_context');
      if (ext) ext.loseContext();
    };
  }, [
    topColor, bottomColor, intensity, rotationSpeed, 
    interactive, glowAmount, pillarWidth, pillarHeight, 
    noiseIntensity, pillarRotation
  ]);

  return <div ref={containerRef} className={`light-pillar-container ${className}`} style={{ mixBlendMode }} />;
};

export default LightPillar;
