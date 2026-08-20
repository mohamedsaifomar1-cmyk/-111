import React, { useEffect, useRef } from 'react';

interface Educational3DCanvasProps {
  primaryColor?: string;
  secondaryColor?: string;
  styleType?: 'geometry3d' | 'floating_cards' | 'math_matrix' | 'particles' | 'none';
  className?: string;
}

export const Educational3DCanvas: React.FC<Educational3DCanvasProps> = ({
  primaryColor = '#6366f1',
  secondaryColor = '#8b5cf6',
  styleType = 'geometry3d',
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 600);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 400);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    window.addEventListener('resize', handleResize);

    // 3D Nodes representation (Icosahedron / Polyhedron / Math constellation)
    const numPoints = styleType === 'particles' ? 60 : 32;
    const points: { x: number; y: number; z: number; ox: number; oy: number; oz: number; vx: number; vy: number; vz: number }[] = [];

    const radius = Math.min(width, height) * 0.28;
    for (let i = 0; i < numPoints; i++) {
      const phi = Math.acos(-1 + (2 * i) / numPoints);
      const theta = Math.sqrt(numPoints * Math.PI) * phi;
      const x = radius * Math.cos(theta) * Math.sin(phi);
      const y = radius * Math.sin(theta) * Math.sin(phi);
      const z = radius * Math.cos(phi);
      points.push({
        x,
        y,
        z,
        ox: x,
        oy: y,
        oz: z,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        vz: (Math.random() - 0.5) * 0.4,
      });
    }

    let angleX = 0;
    let angleY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let isDragging = false;
    let lastMouseX = 0;
    let lastMouseY = 0;

    const onMouseDown = (e: MouseEvent) => {
      isDragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastMouseX;
        const dy = e.clientY - lastMouseY;
        angleY += dx * 0.008;
        angleX += dy * 0.008;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
      }
      const rect = canvas.getBoundingClientRect();
      mouseX = (e.clientX - rect.left - width / 2) * 0.0005;
      mouseY = (e.clientY - rect.top - height / 2) * 0.0005;
    };

    const onMouseUp = () => {
      isDragging = false;
    };

    canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    let time = 0;

    const render = () => {
      time += 0.015;
      if (!isDragging) {
        angleY += 0.005 + mouseX;
        angleX += 0.002 + mouseY;
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const fov = 400;

      // Draw background wave functions for math aesthetics
      if (styleType === 'geometry3d' || styleType === 'math_matrix') {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.08)';
        ctx.lineWidth = 1.5;
        for (let x = 0; x < width; x += 10) {
          const y = cy + Math.sin(x * 0.015 + time) * 35 + Math.cos(x * 0.03 - time) * 20;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.06)';
        for (let x = 0; x < width; x += 10) {
          const y = cy + Math.cos(x * 0.012 - time * 0.8) * 45;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Rotate points in 3D
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      const projected = points.map((p) => {
        // Y rotation
        let x1 = p.ox * cosY - p.oz * sinY;
        let z1 = p.oz * cosY + p.ox * sinY;

        // X rotation
        let y1 = p.oy * cosX - z1 * sinX;
        let z2 = z1 * cosX + p.oy * sinX;

        // Subtle breathing animation
        const pulse = 1 + Math.sin(time * 2 + p.ox) * 0.05;
        x1 *= pulse;
        y1 *= pulse;
        z2 *= pulse;

        const scale = fov / (fov + z2 + 300);
        const x2d = cx + x1 * scale;
        const y2d = cy + y1 * scale;

        return { x: x2d, y: y2d, z: z2, scale, orig: p };
      });

      // Sort by depth (z)
      projected.sort((a, b) => a.z - b.z);

      // Draw connecting 3D wireframe edges
      ctx.lineWidth = 1;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const p1 = projected[i];
          const p2 = projected[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          const maxDist = styleType === 'particles' ? 65 : 100;
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.35 * Math.max(0.1, p1.scale);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(99, 102, 241, ${alpha})`;
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw 3D nodes with glow
      projected.forEach((p) => {
        const nodeSize = Math.max(2.5, 4.5 * p.scale);
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, nodeSize * 2.5);
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        gradient.addColorStop(0.4, primaryColor);
        gradient.addColorStop(1, 'rgba(99, 102, 241, 0)');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(p.x, p.y, nodeSize * 2.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, nodeSize * 0.6), 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [primaryColor, secondaryColor, styleType]);

  return (
    <div className={`relative overflow-hidden cursor-grab active:cursor-grabbing select-none ${className}`}>
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute bottom-2 left-3 bg-slate-900/70 backdrop-blur-md px-2.5 py-1 rounded-md text-[10px] text-slate-400 font-mono border border-slate-800 pointer-events-none">
        اسحب للتدوير ثلاثي الأبعاد ⟳ 3D Interactive
      </div>
    </div>
  );
};
