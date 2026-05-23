import { useEffect, useRef, useState, useImperativeHandle, forwardRef, useMemo } from 'react';
import { playTickSound, playWinnerFanfare } from '../utils/audio';
import { VIBRANT_COLORS } from '../types';
import { Play } from 'lucide-react';

interface SpinningWheelProps {
  names: string[];
  onSpinStart: () => void;
  onSpinEnd: (winner: string) => void;
  isSpinning: boolean;
  spinCounter: number;
  onActiveColorChange?: (color: string) => void;
}

export interface SpinningWheelRef {
  spin: () => void;
}

const SpinningWheel = forwardRef<SpinningWheelRef, SpinningWheelProps>(
  ({ names, onSpinStart, onSpinEnd, isSpinning, spinCounter, onActiveColorChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    
    // Physics states in refs to prevent unnecessary re-renders in deep rendering loop
    const angleRef = useRef<number>(0);
    const velocityRef = useRef<number>(0);
    const isSpinningRef = useRef<boolean>(false);
    const lastActiveIndexRef = useRef<number>(-1);
    
    // For pointer bounce / physical vibration
    const [pointerBounce, setPointerBounce] = useState<number>(0);
    
    // For pointer active slice color tracing
    const [localActiveColor, setLocalActiveColor] = useState<string>('#ff0055');
    const lastColorRef = useRef<string>('');
    
    // Auto-memoized segment colors for given participants
    const segmentColors = useMemo(() => {
      return names.map((_, i) => VIBRANT_COLORS[i % VIBRANT_COLORS.length]);
    }, [names]);

    // Handle incoming spin commands
    const startSpin = () => {
      if (isSpinningRef.current || names.length === 0) return;
      
      onSpinStart();
      isSpinningRef.current = true;
      
      // Determine random velocity
      // High speed base + randomized impulse to ensure winner is totally random
      const baseVelocity = 0.32; 
      const randomImpulse = Math.random() * 0.18;
      velocityRef.current = baseVelocity + randomImpulse;
    };

    // Expose spin action to parent command
    useImperativeHandle(ref, () => ({
      spin: startSpin
    }));

    // Detect browser resizing of container element to keep the canvas perfectly sharp (HDPI support)
    useEffect(() => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const handleResize = () => {
        requestAnimationFrame(() => {
          const currentCanvas = canvasRef.current;
          const currentContainer = containerRef.current;
          if (!currentCanvas || !currentContainer) return;

          const rect = currentContainer.getBoundingClientRect();
          const dpr = window.devicePixelRatio || 1;
          
          // Match parent square container dimension
          const size = Math.min(rect.width, rect.height, 500);
          currentCanvas.width = size * dpr;
          currentCanvas.height = size * dpr;
          currentCanvas.style.width = `${size}px`;
          currentCanvas.style.height = `${size}px`;
        });
      };

      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      handleResize(); // initial invocation

      return () => resizeObserver.disconnect();
    }, []);

    // Physics update frame and Canvas redraw loop
    useEffect(() => {
      let animFrameId: number;
      
      const updatePhysicsAndDraw = () => {
        const canvas = canvasRef.current;
        if (!canvas) {
          animFrameId = requestAnimationFrame(updatePhysicsAndDraw);
          return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          animFrameId = requestAnimationFrame(updatePhysicsAndDraw);
          return;
        }

        const width = canvas.width;
        const height = canvas.height;
        const radius = width / 2;
        const cx = radius;
        const cy = radius;
        
        // Physics update
        if (isSpinningRef.current) {
          // Decay rate (friction) - simulate natural air resistance and mechanical drag
          const drag = 0.983; 
          velocityRef.current *= drag;
          angleRef.current += velocityRef.current;

          // Compute sector index pointing at 12 o'clock pointer (which is -PI/2 angle in Math coord)
          const N = names.length;
          if (N > 0) {
            // Relative angle corresponding to top pointer (1.5 * Math.PI)
            const relativeAngle = (1.5 * Math.PI - (angleRef.current % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
            const activeIndex = Math.floor(relativeAngle / ((2 * Math.PI) / N)) % N;

            // Trigger physical pluck audio and pointer wiggle on partition boundary crossings
            if (activeIndex !== lastActiveIndexRef.current) {
              lastActiveIndexRef.current = activeIndex;
              
              // Map pitch to velocity to make clicks sound physically satisfying (higher pitch = faster speed)
              const velocityRatio = Math.max(0.4, Math.min(1.5, velocityRef.current * 3.5));
              playTickSound(velocityRatio);
              
              // Give pointer physical bend impulse depending on current speed
              setPointerBounce(Math.min(22, 5 + velocityRef.current * 40));
            }
          }

          // Check stop threshhold
          if (velocityRef.current < 0.0012) {
            velocityRef.current = 0;
            isSpinningRef.current = false;
            
            // Re-evaluate winning slice once stationary
            if (names.length > 0) {
              const N = names.length;
              const finalRelativeAngle = (1.5 * Math.PI - (angleRef.current % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
              const winningIndex = Math.floor(finalRelativeAngle / ((2 * Math.PI) / N)) % N;
              
              playWinnerFanfare();
              onSpinEnd(names[winningIndex]);
            }
          }
        }

        // Dampen pointer bend recoil each frame
        setPointerBounce(prev => Math.max(0, prev * 0.88));

        // Live active segment color tracking under the 12 o'clock pointer
        const N = names.length;
        if (N > 0) {
          const relativeAngle = (1.5 * Math.PI - (angleRef.current % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
          const activeIndex = Math.floor(relativeAngle / ((2 * Math.PI) / N)) % N;
          const currentStyleColor = segmentColors[activeIndex];

          if (lastColorRef.current !== currentStyleColor && currentStyleColor) {
            lastColorRef.current = currentStyleColor;
            setLocalActiveColor(currentStyleColor);
            if (onActiveColorChange) {
              onActiveColorChange(currentStyleColor);
            }
          }
        }

        // Let's clear and re-render
        ctx.clearRect(0, 0, width, height);

        if (N === 0) {
          // Render a beautiful sleek glowing placeholder if wheel lies empty
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, radius * 0.9, 0, Math.PI * 2);
          ctx.fillStyle = '#0f0e1d';
          ctx.strokeStyle = 'rgba(153, 0, 255, 0.4)';
          ctx.lineWidth = 4 * (width / 500);
          ctx.fill();
          ctx.stroke();

          // Render centered instruction
          ctx.fillStyle = '#94a3b8';
          ctx.font = `500 ${16 * (width / 500)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('Add names in the sidebar to populate', cx, cy);
          ctx.restore();
          
          animFrameId = requestAnimationFrame(updatePhysicsAndDraw);
          return;
        }

        const arcSize = (2 * Math.PI) / N;

        // Support high standard of design: dynamic layout scale factor
        const scaleFactor = width / 500;

        ctx.save();
        // Shift context coordinate system so that (0,0) resides in center of wheel
        ctx.translate(cx, cy);
        ctx.rotate(angleRef.current);

        // Render sections
        for (let i = 0; i < N; i++) {
          const startArc = i * arcSize;
          const endArc = startArc + arcSize;

          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, radius * 0.88, startArc, endArc);
          ctx.closePath();
          
          ctx.fillStyle = segmentColors[i];
          ctx.fill();

          // Wedge internal dark drop-edge shadow
          ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.arc(0, 0, radius * 0.88, startArc, startArc + arcSize * 0.05);
          ctx.closePath();
          ctx.fill();

          // Render Name Text placed nicely inside slice radiating outwards
          ctx.save();
          // Find mid-angle of segment
          const midArc = startArc + arcSize / 2;
          ctx.rotate(midArc);

          ctx.fillStyle = '#ffffff';
          // Scale font dynamically based on total names and wheel sizing (prevents overlaps)
          const baseFontSize = Math.max(10, Math.min(23, 550 / N));
          ctx.font = `bold ${baseFontSize * scaleFactor}px sans-serif`;
          ctx.textAlign = 'right';
          ctx.textBaseline = 'middle';
          
          // Outer margins padding
          const textMargin = radius * 0.83;
          
          // Truncate name if string extends too long for radius space
          let rawName = names[i];
          let formattedName = rawName.length > 15 ? rawName.slice(0, 13) + '..' : rawName;

          // Add a subtle sleek drop-shadow to text inside wedge to super-power legibility
          ctx.shadowColor = 'rgba(0, 0, 0, 0.75)';
          ctx.shadowBlur = 4 * scaleFactor;
          ctx.shadowOffsetX = 1 * scaleFactor;
          ctx.shadowOffsetY = 2 * scaleFactor;
          
          ctx.fillText(formattedName, textMargin, 0);
          ctx.restore();
        }

        // Draw spokes Divider Lines to enforce clear neon feeling
        for (let i = 0; i < N; i++) {
          const arc = i * arcSize;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(arc) * radius * 0.88, Math.sin(arc) * radius * 0.88);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.lineWidth = 1.5 * scaleFactor;
          ctx.stroke();
        }

        ctx.restore(); // restore to standard state from center coordinates

        // Now draw static overlay parts (outer ring, center axle hubcap, arrows)

        // Outer Neon Glow Ring
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.88, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(153, 0, 255, 0.6)';
        ctx.lineWidth = 6 * scaleFactor;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.88 + 3, 0, Math.PI * 2);
        ctx.strokeStyle = '#9900ff';
        ctx.lineWidth = 1.5 * scaleFactor;
        ctx.stroke();
        ctx.restore();

        // 3. Center Premium Axle Cap (Gold / Silver chrome bezel)
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.16, 0, Math.PI * 2);
        
        // Metallic golden-chrome gradient
        const metalGrad = ctx.createRadialGradient(cx - 3, cy - 3, 1, cx, cy, radius * 0.155);
        metalGrad.addColorStop(0, '#ffffff');
        metalGrad.addColorStop(0.1, '#e2e8f0');
        metalGrad.addColorStop(0.4, '#1e293b');
        metalGrad.addColorStop(0.8, '#0f172a');
        metalGrad.addColorStop(1, '#020617');
        
        ctx.fillStyle = metalGrad;
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 10 * scaleFactor;
        ctx.fill();

        // Inner glowing core
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.08, 0, Math.PI * 2);
        const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 0.085);
        coreGrad.addColorStop(0.1, '#a855f7');
        coreGrad.addColorStop(0.6, '#6b21a8');
        coreGrad.addColorStop(1, '#000000');
        ctx.fillStyle = coreGrad;
        ctx.fill();

        // Thin golden outline on hub
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 0.16, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1 * scaleFactor;
        ctx.stroke();
        ctx.restore();

        animFrameId = requestAnimationFrame(updatePhysicsAndDraw);
      };

      updatePhysicsAndDraw();

      return () => cancelAnimationFrame(animFrameId);
    }, [names, segmentColors]);

    return (
      <div className="relative flex flex-col items-center select-none w-full" ref={containerRef}>
        
        {/* Outer ambient glow backlight underneath wheel */}
        <div className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] w-[80%] h-[80%] rounded-full bg-purple-500/10 blur-[100px] pointer-events-none -z-10" />

        {/* Pointer indicators at Top Center with physical wiggle rotation */}
        <div 
          className="absolute -top-3 z-30 transition-shadow pointer-events-none"
          style={{
            transformOrigin: '50% 0%',
            transform: `rotate(${pointerBounce}deg)`,
          }}
        >
          {/* Neon glowing arrow */}
          <div className="relative">
            {/* Arrow SVG shape pointing down */}
            <svg 
              width="44" 
              height="38" 
              viewBox="0 0 44 38" 
              fill="none" 
              className="animate-pulse"
              style={{
                filter: `drop-shadow(0 0 12px ${localActiveColor})`,
                transition: 'filter 0.1s ease',
              }}
            >
              <path 
                d="M17.4019 33.5C19.3264 36.8333 24.1336 36.8333 26.0581 33.5L41.6466 6.5C43.5711 3.16667 41.1675 1.48839e-06 37.3185 1.15187e-06L6.1415 4.96696e-07C2.2925 1.60175e-07 -0.11112 3.16666 1.81338 6.5L17.4019 33.5Z" 
                fill={localActiveColor} 
                style={{ transition: 'fill 0.1s ease' }}
              />
              {/* Elegant dynamic border highlight */}
              <path 
                d="M18.2679 33C19.8075 35.6667 23.6525 35.6667 25.1921 33L40.7806 6C42.3202 3.33333 40.3977 1 37.3185 1H6.1415C3.0623 1 1.13978 3.33333 2.67938 6L18.2679 33Z" 
                stroke="#ffffff"
                strokeWidth="1.5"
                strokeOpacity="0.4"
              />
            </svg>
            <div className="absolute top-1 left-[50%] translate-x-[-50%] w-3 h-3 bg-white rounded-full blur-[2px]" />
          </div>
        </div>

        {/* Main Canvas with futuristic neon cyber bordures */}
        <div className="relative rounded-full p-2.5 bg-slate-950/40 backdrop-blur-md border border-white/5 shadow-[0_0_50px_rgba(153,0,255,0.25)]">
          
          {/* Floating ring layer */}
          <div className="absolute inset-0 rounded-full border border-purple-500/15 pointer-events-none p-1.5" />
          <div className="absolute inset-2.5 rounded-full border border-cyan-500/10 pointer-events-none" />
          
          <canvas
            ref={canvasRef}
            className="block cursor-pointer outline-none relative z-10 mx-auto"
            onClick={startSpin}
          />

          {/* Centered play button overlay if idle */}
          {names.length > 0 && !isSpinning && (
            <button
              id="center-play-button"
              onClick={startSpin}
              className="absolute top-[50%] left-[50%] translate-x-[-50%] translate-y-[-50%] z-20 w-[64px] h-[64px] rounded-full bg-slate-950/90 hover:bg-black text-[#ff0055] hover:text-[#00ffcc] border border-white/10 flex items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer shadow-[0_0_20px_rgba(0,0,0,0.8),0_0_12px_rgba(255,0,85,0.2)] hover:shadow-[0_0_30px_rgba(0,255,204,0.4)] group"
              title="Click to Spin!"
            >
              <Play fill="currentColor" size={24} className="ml-1 transition-transform group-hover:scale-105" />
            </button>
          )}
        </div>

      </div>
    );
  }
);

SpinningWheel.displayName = 'SpinningWheel';
export default SpinningWheel;
