import React, { useEffect, useRef } from 'react';

/**
 * 3D Neural Brain Visualization
 * Generates an animated 3D neural brain structure with glowing nodes, synaptic links,
 * rotating orbital rings, mouse parallax, and dynamic purple/cyan/magenta lighting.
 */
export const NeuralBrain: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 600);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 600;
    };
    window.addEventListener('resize', handleResize);

    // Mouse coordinates for parallax
    let mouseX = 0;
    let mouseY = 0;
    let targetRotX = 0;
    let targetRotY = 0;
    let currentRotX = 0;
    let currentRotY = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = (e.clientX - rect.left) / width - 0.5;
      const y = (e.clientY - rect.top) / height - 0.5;
      targetRotY = x * 0.8;
      targetRotX = -y * 0.6;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Generate 3D Brain Point Cloud (Two Ellipsoidal Hemispheres)
    interface Node3D {
      x: number;
      y: number;
      z: number;
      baseX: number;
      baseY: number;
      baseZ: number;
      color: string;
      size: number;
      pulseOffset: number;
      hemisphere: number; // -1 for left, 1 for right
    }

    const numNodes = 420;
    const nodes: Node3D[] = [];
    const colors = ['#A855F7', '#7C3AED', '#22D3EE', '#D946EF', '#38BDF8'];

    for (let i = 0; i < numNodes; i++) {
      const hemi = i % 2 === 0 ? -1 : 1;
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      
      const r = Math.cbrt(Math.random()) * 0.95 + 0.15;
      
      // Brain-like deformation (widened, dented in middle fissure, lobed)
      let bx = r * Math.sin(phi) * Math.cos(theta) * 110;
      let by = r * Math.sin(phi) * Math.sin(theta) * 90;
      let bz = r * Math.cos(phi) * 130;

      // Shift hemispheres apart slightly
      bx = bx * 0.78 + hemi * 32;
      // Frontal & occipital lobe elongation
      if (bz > 0) bz *= 1.15;
      if (by < 0) by *= 0.85;

      nodes.push({
        x: bx,
        y: by,
        z: bz,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 2.2 + 1.2,
        pulseOffset: Math.random() * Math.PI * 2,
        hemisphere: hemi
      });
    }

    // Connect close neighbors
    const edges: [number, number, number][] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].baseX - nodes[j].baseX;
        const dy = nodes[i].baseY - nodes[j].baseY;
        const dz = nodes[i].baseZ - nodes[j].baseZ;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 32 && (nodes[i].hemisphere === nodes[j].hemisphere || Math.random() < 0.05)) {
          edges.push([i, j, dist]);
        }
      }
    }

    // Orbital Rings particles
    const ringParticles: { angle: number; radius: number; speed: number; tilt: number; color: string }[] = [];
    for (let i = 0; i < 70; i++) {
      ringParticles.push({
        angle: (i / 70) * Math.PI * 2,
        radius: 200 + (i % 3) * 18,
        speed: 0.005 + (i % 2) * 0.003,
        tilt: 0.45,
        color: i % 2 === 0 ? '#22D3EE' : '#A855F7'
      });
    }

    let time = 0;
    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // Smooth camera interpolation
      currentRotX += (targetRotX - currentRotX) * 0.05;
      currentRotY += (targetRotY - currentRotY) * 0.05;

      const autoRotY = time * 0.35 + currentRotY;
      const rotX = Math.sin(time * 0.2) * 0.15 + currentRotX;

      const cosY = Math.cos(autoRotY);
      const sinY = Math.sin(autoRotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      const fov = 420;
      const centerX = width / 2;
      const centerY = height / 2;

      // Project nodes to 2D screen
      const projected = nodes.map((node) => {
        // Rotation around Y
        const x1 = node.baseX * cosY - node.baseZ * sinY;
        const z1 = node.baseZ * cosY + node.baseX * sinY;
        // Rotation around X
        const y2 = node.baseY * cosX - z1 * sinX;
        const z2 = z1 * cosX + node.baseY * sinX;

        const distance = fov / (fov + z2 + 250);
        const screenX = centerX + x1 * distance * 1.5;
        const screenY = centerY + y2 * distance * 1.5;
        const depthAlpha = Math.max(0.15, Math.min(1.0, (z2 + 200) / 360));

        return { screenX, screenY, distance, depthAlpha, z: z2, node };
      });

      // Sort by depth for correct layering
      projected.sort((a, b) => a.z - b.z);

      // 1. Draw glowing synaptic connections
      ctx.lineWidth = 0.8;
      edges.forEach(([i, j, dist]) => {
        const p1 = projected[i];
        const p2 = projected[j];
        if (!p1 || !p2) return;

        const pulse = (Math.sin(time * 4 + dist * 0.1) + 1) / 2;
        const alpha = Math.min(p1.depthAlpha, p2.depthAlpha) * (0.15 + pulse * 0.3);

        ctx.strokeStyle = `rgba(168, 85, 247, ${alpha})`;
        ctx.beginPath();
        ctx.moveTo(p1.screenX, p1.screenY);
        ctx.lineTo(p2.screenX, p2.screenY);
        ctx.stroke();
      });

      // 2. Draw glowing nodes
      projected.forEach((p) => {
        const pulse = Math.sin(time * 3 + p.node.pulseOffset) * 0.5 + 1;
        const r = p.node.size * p.distance * 1.4 * pulse;

        // Outer glow
        const grad = ctx.createRadialGradient(p.screenX, p.screenY, 0, p.screenX, p.screenY, r * 3);
        grad.addColorStop(0, p.node.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.screenX, p.screenY, r * 3, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.screenX, p.screenY, Math.max(1, r * 0.7), 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Draw holographic orbital rings
      ringParticles.forEach((ring) => {
        ring.angle += ring.speed;
        const rx = Math.cos(ring.angle) * ring.radius;
        const rz = Math.sin(ring.angle) * ring.radius;
        const ry = Math.sin(ring.angle) * (ring.radius * ring.tilt);

        // Apply rotation
        const x1 = rx * cosY - rz * sinY;
        const z1 = rz * cosY + rx * sinY;
        const y2 = ry * cosX - z1 * sinX;
        const z2 = z1 * cosX + ry * sinX;

        const distance = fov / (fov + z2 + 250);
        const sx = centerX + x1 * distance * 1.5;
        const sy = centerY + y2 * distance * 1.5;

        ctx.fillStyle = ring.color;
        ctx.shadowColor = ring.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.8 * distance, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      <canvas ref={canvasRef} className="w-full h-full block opacity-85" />
    </div>
  );
};
