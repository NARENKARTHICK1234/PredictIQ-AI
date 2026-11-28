import React, { useEffect, useRef } from 'react';

export const DataPipeline: React.FC = () => {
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

    // Nodes representing data transformation steps
    const numPipes = 6;
    const packets: { x: number; y: number; speed: number; lane: number; color: string }[] = [];
    const colors = ['#22D3EE', '#A855F7', '#10B981', '#D946EF'];

    for (let i = 0; i < 40; i++) {
      packets.push({
        x: Math.random() * width,
        y: 0,
        speed: Math.random() * 2.5 + 1.2,
        lane: Math.floor(Math.random() * numPipes),
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Draw grid tracks
      const laneSpacing = height / (numPipes + 1);
      ctx.lineWidth = 1;
      for (let i = 1; i <= numPipes; i++) {
        const y = i * laneSpacing;
        ctx.strokeStyle = 'rgba(124, 58, 237, 0.12)';
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();

        // Node boxes
        for (let j = 1; j <= 4; j++) {
          const nx = (width / 5) * j;
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.25)';
          ctx.fillStyle = 'rgba(17, 22, 43, 0.6)';
          ctx.beginPath();
          ctx.rect(nx - 12, y - 12, 24, 24);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Draw moving packets
      packets.forEach((p) => {
        p.x += p.speed;
        if (p.x > width) p.x = 0;
        const y = (p.lane + 1) * laneSpacing;

        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(p.x, y, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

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
      <canvas ref={canvasRef} className="w-full h-full block opacity-70" />
    </div>
  );
};
