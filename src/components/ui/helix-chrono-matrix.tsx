'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Play, Pause } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FiberPoint {
    x: number;
    y: number;
    baseY: number;
    vy: number;
    excitation: number;
}

interface FiberRing {
    points: FiberPoint[];
    radius: number;
    baseRadius: number;
    yOffset: number;
    rotationSpeed: number;
    angle: number;
    harmonicOffset: number;
}

interface Particle {
    ringIndex: number;
    progress: number; // 0 to 1 along the ring
    speed: number;
    size: number;
}

export interface HelixChronoMatrixProps {
    headline?: string;
    className?: string;
    lineColor?: string;
    transparentBg?: boolean;
    lowPower?: boolean;
}

type TopologyMode = 'DOUBLE_HELIX' | 'NEURAL_STRATA' | 'QUANTUM_RIBBONS';

export function HelixChronoMatrix({
    headline = "STRATA",
    className = "",
    lineColor = "red",
    transparentBg = true,
    lowPower = false,
}: HelixChronoMatrixProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    const [isDarkMode, setIsDarkMode] = useState(true);
    const [isRunning, setIsRunning] = useState(true);
    const [topology, setTopology] = useState<TopologyMode>('DOUBLE_HELIX');

    // Sync theme
    useEffect(() => {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        setIsDarkMode(mediaQuery.matches);
        const handler = (e: MediaQueryListEvent) => setIsDarkMode(e.matches);
        mediaQuery.addEventListener('change', handler);
        return () => mediaQuery.removeEventListener('change', handler);
    }, []);

    // Smooth pointer ref
    const pointerRef = useRef({
        x: -2000,
        y: -2000,
        targetX: -2000,
        targetY: -2000,
        radius: 220,
    });

    const ringsRef = useRef<FiberRing[]>([]);
    const particlesRef = useRef<Particle[]>([]);
    const dimensionsRef = useRef({ width: 0, height: 0 });
    const topologyTransitionRef = useRef({ progress: 1, from: 'DOUBLE_HELIX' as TopologyMode, to: 'DOUBLE_HELIX' as TopologyMode });

    // Initialize stratified 3D ribbon fibers and traveling particles
    const initTopology = useCallback((width: number, height: number) => {
        const rings: FiberRing[] = [];
        const isMobileCanvas = width < 768;
        // Higher vertex resolution paired with closed quadratic Bezier curves eliminates blocky corners
        const ringCount = (lowPower || isMobileCanvas) ? 8 : 16;
        const pointsPerRing = (lowPower || isMobileCanvas) ? 56 : 96;

        for (let r = 0; r < ringCount; r++) {
            const progress = r / ringCount;
            const points: FiberPoint[] = [];
            const baseRadius = Math.min(width, height) * 0.35 * (0.4 + progress * 0.6);
            const yOffset = (progress - 0.5) * (height * 0.45);

            for (let p = 0; p < pointsPerRing; p++) {
                points.push({
                    x: 0,
                    y: 0,
                    baseY: yOffset,
                    vy: 0,
                    excitation: 0,
                });
            }

            rings.push({
                points,
                radius: baseRadius,
                baseRadius,
                yOffset,
                rotationSpeed: (r % 2 === 0 ? 1 : -1) * (0.002 + (r / ringCount) * 0.0025),
                angle: (r * Math.PI) / ringCount,
                harmonicOffset: r * 0.2,
            });
        }

        ringsRef.current = rings;

        // Initialize moving particles along the lines
        const particles: Particle[] = [];
        const particleCount = (lowPower || isMobileCanvas) ? 10 : 22;
        for (let i = 0; i < particleCount; i++) {
            particles.push({
                ringIndex: Math.floor(Math.random() * ringCount),
                progress: Math.random(),
                speed: (Math.random() * 0.003 + 0.001) * (Math.random() > 0.5 ? 1 : -1),
                size: Math.random() * 1.5 + 1.5,
            });
        }
        particlesRef.current = particles;
    }, [lowPower]);

    // Canvas Resize Observer
    useEffect(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const rect = entry.contentRect;
                // Keep integer DPR up to 2x so strokes stay crisp and anti-aliased on Retina/mobile screens.
                const dpr = Math.min(window.devicePixelRatio || 1, 2);

                dimensionsRef.current = { width: rect.width, height: rect.height };
                canvas.width = Math.round(rect.width * dpr);
                canvas.height = Math.round(rect.height * dpr);
                canvas.style.width = `${rect.width}px`;
                canvas.style.height = `${rect.height}px`;

                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.scale(dpr, dpr);
                initTopology(rect.width, rect.height);
            }
        });

        resizeObserver.observe(container);
        return () => resizeObserver.disconnect();
    }, [initTopology]);

    // Handle topology transition
    const handleTopologyChange = (newMode: TopologyMode) => {
        if (newMode === topology) return;
        topologyTransitionRef.current = {
            progress: 0,
            from: topology,
            to: newMode,
        };
        setTopology(newMode);
    };

    // Main Render & Smooth Physics Loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        let animId = 0;
        let time = 0;
        let lastFrameTime = 0;
        let isInView = true;

        const scheduleRender = () => {
            if (!animId && isRunning && isInView && !document.hidden) {
                animId = requestAnimationFrame(render);
            }
        };

        const render = (now: number) => {
            animId = 0;
            if (!isRunning || !isInView || document.hidden) return;

            // Delta-time normalized step at native display refresh rate (no artificial FPS lock or scroll freeze)
            const dt = lastFrameTime ? Math.min((now - lastFrameTime) / 1000, 0.05) : 1 / 60;
            lastFrameTime = now;
            const dt60 = dt * 60;

            time += 0.72 * dt;
            const { width, height } = dimensionsRef.current;
            const pointer = pointerRef.current;
            const rings = ringsRef.current;
            const particles = particlesRef.current;
            const trans = topologyTransitionRef.current;

            if (trans.progress < 1) {
                trans.progress = Math.min(1, trans.progress + 0.05 * dt60);
            }

            // Silky smooth mouse interpolation (Lerp)
            const pointerLerp = Math.min(1, 0.1 * dt60);
            pointer.x += (pointer.targetX - pointer.x) * pointerLerp;
            pointer.y += (pointer.targetY - pointer.y) * pointerLerp;

            const isDark = document.documentElement.classList.contains('dark') || isDarkMode;
            const bgColor = isDark ? '#090a0f' : '#f8fafc';

            if (transparentBg) {
                ctx.save();
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.restore();
            } else {
                ctx.fillStyle = bgColor;
                ctx.fillRect(0, 0, width, height);
            }

            const centerX = width / 2;
            const centerY = height / 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.shadowBlur = 0;

            const getModePos = (mode: TopologyMode, theta: number, ringRadius: number, ringYOffset: number, harmonicOffset: number) => {
                let x = Math.cos(theta) * ringRadius;
                const z = Math.sin(theta) * ringRadius;
                let y = ringYOffset;

                if (mode === 'DOUBLE_HELIX') {
                    y += Math.sin(theta * 2 + time * 2 + harmonicOffset) * 45;
                } else if (mode === 'NEURAL_STRATA') {
                    x += Math.sin(y * 0.02 + time * 1.5) * 35;
                    y += Math.cos(theta * 3 + time) * 30;
                } else {
                    x *= 1 + Math.sin(theta * 4 + time * 1.2) * 0.15;
                    y += Math.sin(x * 0.008 + time * 2) * 50;
                }
                return { x, y, z };
            };

            const easeProgress = trans.progress < 0.5
                ? 2 * trans.progress * trans.progress
                : -1 + (4 - 2 * trans.progress) * trans.progress;
            const waveLerp = Math.min(1, 0.1 * dt60);

            // Render fibers
            for (let rIdx = 0; rIdx < rings.length; rIdx++) {
                const ring = rings[rIdx];
                ring.angle += ring.rotationSpeed * dt60;

                const points = ring.points;
                const numPoints = points.length;
                let avgExcitation = 0;

                for (let pIdx = 0; pIdx < numPoints; pIdx++) {
                    const pt = points[pIdx];
                    const theta = (pIdx / numPoints) * Math.PI * 2 + ring.angle;

                    let x3D: number;
                    let y3D: number;
                    let z3D: number;

                    if (trans.progress >= 1 || trans.from === trans.to) {
                        const pos = getModePos(trans.to, theta, ring.radius, ring.yOffset, ring.harmonicOffset);
                        x3D = pos.x;
                        y3D = pos.y;
                        z3D = pos.z;
                    } else {
                        const posFrom = getModePos(trans.from, theta, ring.radius, ring.yOffset, ring.harmonicOffset);
                        const posTo = getModePos(trans.to, theta, ring.radius, ring.yOffset, ring.harmonicOffset);
                        x3D = posFrom.x + (posTo.x - posFrom.x) * easeProgress;
                        y3D = posFrom.y + (posTo.y - posFrom.y) * easeProgress;
                        z3D = posFrom.z + (posTo.z - posFrom.z) * easeProgress;
                    }

                    const fov = 600;
                    const cameraDist = 550;
                    const scale = fov / (cameraDist + z3D);

                    pt.x = centerX + x3D * scale;
                    pt.y = centerY + (y3D + pt.vy) * scale;

                    // Automatic continuous excitation wave synchronized with rotation
                    const wavePhase = theta * 2.0 - time * 2.4 + ring.harmonicOffset;
                    const travelingWave = (Math.sin(wavePhase) + 1) * 0.5;
                    const zProminence = Math.max(0, (z3D + ring.radius) / (2 * ring.radius));
                    const autoExcitation = Math.pow(travelingWave, 1.4) * (0.35 + zProminence * 0.65);

                    // Fluid vertical undulating wave
                    const waveTargetVy = Math.sin(theta * 1.5 + time * 1.8 + ring.harmonicOffset) * 6 * zProminence;
                    pt.vy += (waveTargetVy - pt.vy) * waveLerp;
                    pt.excitation = autoExcitation;
                    avgExcitation += pt.excitation;
                }

                // Draw closed C1-smooth quadratic Bezier midpoint spline instead of angular polygon segments
                ctx.beginPath();
                const lastPt = points[numPoints - 1];
                const firstPt = points[0];
                ctx.moveTo((lastPt.x + firstPt.x) * 0.5, (lastPt.y + firstPt.y) * 0.5);

                for (let pIdx = 0; pIdx < numPoints; pIdx++) {
                    const curr = points[pIdx];
                    const next = points[(pIdx + 1) % numPoints];
                    ctx.quadraticCurveTo(
                        curr.x,
                        curr.y,
                        (curr.x + next.x) * 0.5,
                        (curr.y + next.y) * 0.5
                    );
                }
                ctx.closePath();

                avgExcitation /= numPoints;
                const ringGlow = Math.min(1, 0.45 + avgExcitation * 0.55);

                if (lineColor === 'red' || lineColor === 'soft-red') {
                    const r = lineColor === 'red' ? 239 : 251;
                    const g = lineColor === 'red' ? 68 : 113;
                    const b = lineColor === 'red' ? 68 : 133;
                    const coreWidth = 1.2 + ringGlow * 1.4;

                    // Fast layered halo pass (replaces expensive CPU shadowBlur)
                    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${0.1 + ringGlow * 0.12})`;
                    ctx.lineWidth = coreWidth * 2.8;
                    ctx.stroke();

                    ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(1, 0.42 + ringGlow * 0.58)})`;
                    ctx.lineWidth = coreWidth;
                    ctx.stroke();
                } else {
                    const coreWidth = 1.0 + ringGlow * 1.2;
                    ctx.strokeStyle = isDark
                        ? `rgba(255, 255, 255, ${0.1 + ringGlow * 0.1})`
                        : `rgba(15, 23, 42, ${0.08 + ringGlow * 0.08})`;
                    ctx.lineWidth = coreWidth * 2.6;
                    ctx.stroke();

                    ctx.strokeStyle = isDark
                        ? `rgba(255, 255, 255, ${Math.min(1, 0.42 + ringGlow * 0.58)})`
                        : `rgba(0, 0, 0, ${Math.min(1, 0.42 + ringGlow * 0.58)})`;
                    ctx.lineWidth = coreWidth;
                    ctx.stroke();
                }
            }

            // Render Traveling Points smoothly along the curved fiber points
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.progress = (p.progress + p.speed * dt60 + 1) % 1;

                const ring = rings[p.ringIndex];
                if (!ring) continue;

                const numPoints = ring.points.length;
                const exactIndex = p.progress * numPoints;
                const pIdx1 = Math.floor(exactIndex) % numPoints;
                const pIdx2 = (pIdx1 + 1) % numPoints;
                const blend = exactIndex - Math.floor(exactIndex);

                const p0 = ring.points[pIdx1];
                const p1 = ring.points[pIdx2];
                const projX = p0.x + (p1.x - p0.x) * blend;
                const projY = p0.y + (p1.y - p0.y) * blend;

                const theta = (exactIndex / numPoints) * Math.PI * 2 + ring.angle;
                const z3D = Math.sin(theta) * ring.radius;
                const scale = 600 / (550 + z3D);

                const particlePulse = (Math.sin(p.progress * Math.PI * 4 + time * 3.2 + p.ringIndex * 1.2) + 1) * 0.5;
                const coreRadius = (p.size + particlePulse * 0.8) * scale;

                // Soft outer halo disc (no CPU shadowBlur)
                ctx.beginPath();
                ctx.arc(projX, projY, coreRadius * 2.4, 0, Math.PI * 2);
                if (lineColor === 'red') {
                    ctx.fillStyle = `rgba(239, 68, 68, ${0.16 + particlePulse * 0.18})`;
                } else if (lineColor === 'soft-red') {
                    ctx.fillStyle = `rgba(251, 113, 133, ${0.16 + particlePulse * 0.18})`;
                } else {
                    ctx.fillStyle = isDark
                        ? `rgba(255, 255, 255, ${0.14 + particlePulse * 0.14})`
                        : `rgba(15, 23, 42, ${0.1 + particlePulse * 0.1})`;
                }
                ctx.fill();

                // Crisp core particle
                ctx.beginPath();
                ctx.arc(projX, projY, coreRadius, 0, Math.PI * 2);
                if (lineColor === 'red') {
                    ctx.fillStyle = particlePulse > 0.35 ? '#ff4d4d' : '#ef4444';
                } else if (lineColor === 'soft-red') {
                    ctx.fillStyle = particlePulse > 0.35 ? '#fda4af' : '#fb7185';
                } else {
                    ctx.fillStyle = isDark ? '#ffffff' : '#0f172a';
                }
                ctx.fill();

                ctx.lineWidth = 0.5;
                ctx.strokeStyle = lineColor === 'red'
                    ? 'rgba(255, 200, 200, 0.7)'
                    : lineColor === 'soft-red'
                        ? 'rgba(255, 228, 230, 0.7)'
                        : (isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.3)');
                ctx.stroke();
            }

            scheduleRender();
        };

        const observer = new IntersectionObserver(([entry]) => {
            isInView = entry.isIntersecting;
            if (isInView) {
                lastFrameTime = 0;
                scheduleRender();
            } else if (animId) {
                cancelAnimationFrame(animId);
                animId = 0;
            }
        });
        observer.observe(canvas);

        const handleVisibilityChange = () => {
            if (!document.hidden) {
                lastFrameTime = 0;
                scheduleRender();
            } else if (animId) {
                cancelAnimationFrame(animId);
                animId = 0;
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);
        scheduleRender();

        return () => {
            if (animId) cancelAnimationFrame(animId);
            observer.disconnect();
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [isRunning, topology, isDarkMode, transparentBg, lineColor, lowPower]);

    const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        pointerRef.current.targetX = e.clientX - rect.left;
        pointerRef.current.targetY = e.clientY - rect.top;
    };

    const handlePointerLeave = () => {
        pointerRef.current.targetX = -2000;
        pointerRef.current.targetY = -2000;
    };

    return (
        <div
            ref={containerRef}
            onMouseMove={handlePointerMove}
            onMouseLeave={handlePointerLeave}
            className={cn(
                "group relative flex h-full w-full select-none flex-col justify-between overflow-hidden transition-colors duration-700",
                transparentBg ? "!bg-transparent" : "bg-slate-50 dark:bg-[#090a0f]",
                className
            )}
        >
            <canvas
                ref={canvasRef}
                className="absolute inset-0 block h-full w-full cursor-crosshair bg-transparent"
                style={{ backgroundColor: 'transparent' }}
            />

            <div className="relative z-20 flex h-full w-full flex-col justify-between p-6 md:p-10">
                {/* Top Header Deck */}
                <header className="flex w-full flex-wrap items-center justify-between gap-4 font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                    <div className="flex items-center gap-2">
                        {/* Topology Selector */}
                        <div className="flex items-center gap-1 rounded-xl border border-neutral-200 bg-white/80 p-1 backdrop-blur-md dark:border-neutral-800 dark:bg-neutral-900/80 shadow-sm">
                            {(['DOUBLE_HELIX', 'NEURAL_STRATA', 'QUANTUM_RIBBONS'] as TopologyMode[]).map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => handleTopologyChange(mode)}
                                    className={cn(
                                        "rounded-lg px-2.5 py-1 text-[10px] font-medium tracking-wider transition-all duration-300",
                                        topology === mode
                                            ? "bg-neutral-900 text-white shadow-sm dark:bg-white dark:text-black"
                                            : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
                                    )}
                                >
                                    {mode.replace('_', ' ')}
                                </button>
                            ))}
                        </div>

                        <button
                            onClick={() => setIsRunning((prev) => !prev)}
                            className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white/80 px-3 py-1.5 backdrop-blur-md transition-all hover:bg-neutral-100 dark:border-neutral-800 dark:bg-neutral-900/80 dark:hover:bg-neutral-800 shadow-sm"
                        >
                            {isRunning ? <Pause className="size-3" /> : <Play className="size-3" />}
                            <span className="font-mono text-[10px]">{isRunning ? "FREEZE" : "RUN"}</span>
                        </button>
                    </div>
                </header>

                {/* Center Stencil Typography */}
                <main className="pointer-events-none flex flex-col items-center justify-center text-center">
                    <h1 className="font-mono text-6xl font-black tracking-tighter uppercase sm:text-7xl md:text-9xl text-neutral-900/90 dark:text-white/90">
                        {headline}
                    </h1>
                </main>

                <div />
            </div>
        </div>
    );
}

export default HelixChronoMatrix;
