import React, { useEffect, useRef } from 'react';

export const DatabaseBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Cylindrical database servers
    let time = 0;
    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      // Draw 3D-like isometric database cylinders
      const cylinders = [
        { x: cx - 220, y: cy - 20, disks: 6, color: '#22D3EE' },
        { x: cx, y: cy + 40, disks: 8, color: '#A855F7' },
        { x: cx + 220, y: cy - 20, disks: 6, color: '#38BDF8' }
      ];

      cylinders.forEach((cyl, idx) => {
        const floatY = Math.sin(time + idx) * 8;
        for (let i = 0; i < cyl.disks; i++) {
          const dy = cyl.y + floatY - i * 18;
          ctx.strokeStyle = cyl.color;
          ctx.lineWidth = 1.2;
          ctx.fillStyle = 'rgba(17, 22, 43, 0.7)';

          // Ellipse disk
          ctx.beginPath();
          ctx.ellipse(cyl.x, dy, 70, 24, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Pulsing activity LED
          const ledAlpha = (Math.sin(time * 4 + i + idx) + 1) / 2;
          ctx.fillStyle = `rgba(34, 211, 238, ${ledAlpha})`;
          ctx.beginPath();
          ctx.arc(cyl.x + 45, dy + 2, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Data beams between databases
      const beamAlpha = (Math.sin(time * 3) + 1) / 4 + 0.15;
      ctx.strokeStyle = `rgba(168, 85, 247, ${beamAlpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 150, cy);
      ctx.lineTo(cx, cy + 40);
      ctx.lineTo(cx + 150, cy);
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <canvas ref={canvasRef} className="w-full h-full block opacity-60" />
    </div>
  );
};
