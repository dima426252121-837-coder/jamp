import React, { useRef, useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { HeroId, KitId } from '../types';
import { HEROES_DATA } from '../data/heroesData';
import { audio } from '../utils/audio';
import { Zap, Sparkles, Trophy, RotateCcw, Volume2, ShieldAlert, Award } from 'lucide-react';

interface PenaltyGameProps {
  selectedHero: HeroId;
  selectedKit: KitId;
  powerBonus: number;
  precisionBonus: number;
  curveBonus: number;
  onGoalScored: (goldenBallsEarned: number) => void;
}

export const PenaltyGame: React.FC<PenaltyGameProps> = ({
  selectedHero,
  selectedKit,
  powerBonus,
  precisionBonus,
  curveBonus,
  onGoalScored,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hero = HEROES_DATA[selectedHero];
  const kit = hero.kits.find((k) => k.id === selectedKit) || hero.kits[0];

  // Game state
  const [shotCount, setShotCount] = useState<number>(0);
  const [goalsScored, setGoalsScored] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [commentary, setCommentary] = useState<string>(
    `Матч начинается! На точке — легендарный ${hero.name}. Готовься к удару!`
  );
  const [isLoadingCommentary, setIsLoadingCommentary] = useState<boolean>(false);

  // Aiming parameters
  const [aimX, setAimX] = useState<number>(0); // -1 (left) to +1 (right)
  const [aimY, setAimY] = useState<number>(0.3); // 0 (bottom) to 1 (top corner)
  const [curve, setCurve] = useState<number>(0); // -1 (curve left) to +1 (curve right)
  const [isPowerGaugeActive, setIsPowerGaugeActive] = useState<boolean>(false);
  const [power, setPower] = useState<number>(50); // 0 to 100
  const [superPowerActive, setSuperPowerActive] = useState<boolean>(false);
  const [isShooting, setIsShooting] = useState<boolean>(false);
  const [lastShotResult, setLastShotResult] = useState<'goal' | 'superGoal' | 'saved' | 'missed' | null>(null);

  // Free kick wall obstacle mode toggle
  const [isFreeKickMode, setIsFreeKickMode] = useState<boolean>(false);

  // Power gauge animation loop
  useEffect(() => {
    let animationFrameId: number;
    let direction = 1;

    if (isPowerGaugeActive) {
      const updateGauge = () => {
        setPower((prev) => {
          let next = prev + direction * 2.5;
          if (next >= 100) {
            next = 100;
            direction = -1;
          } else if (next <= 0) {
            next = 0;
            direction = 1;
          }
          return next;
        });
        animationFrameId = requestAnimationFrame(updateGauge);
      };
      animationFrameId = requestAnimationFrame(updateGauge);
    }

    return () => cancelAnimationFrame(animationFrameId);
  }, [isPowerGaugeActive]);

  // Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const dpr = Math.max(1, window.devicePixelRatio || 2);
    const logicalW = canvas.parentElement?.clientWidth || 800;
    const logicalH = 480;

    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;

    const W = logicalW;
    const H = logicalH;

    // Render perspective pitch & goal in High Definition
    const drawPitch = () => {
      ctx.save();
      ctx.scale(dpr, dpr);

      // Night Sky & Stadium Backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.4);
      skyGrad.addColorStop(0, '#020617');
      skyGrad.addColorStop(0.5, '#0b1329');
      skyGrad.addColorStop(1, '#064e3b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Stadium Floodlights Flare (Top Left & Top Right)
      const leftLight = ctx.createRadialGradient(W * 0.15, 0, 5, W * 0.15, 0, 180);
      leftLight.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      leftLight.addColorStop(0.3, 'rgba(56, 189, 248, 0.2)');
      leftLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = leftLight;
      ctx.fillRect(0, 0, W, H);

      const rightLight = ctx.createRadialGradient(W * 0.85, 0, 5, W * 0.85, 0, 180);
      rightLight.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      rightLight.addColorStop(0.3, 'rgba(56, 189, 248, 0.2)');
      rightLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rightLight;
      ctx.fillRect(0, 0, W, H);

      // Stadium Crowd Silhouette Line
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, H * 0.18, W, H * 0.05);

      // Camera Flash Lights in Crowd
      const time = Date.now() * 0.003;
      for (let i = 0; i < 12; i++) {
        const flashX = (Math.sin(i * 99 + time) * 0.5 + 0.5) * W;
        const flashY = H * 0.18 + (Math.cos(i * 33 + time) * 0.5 + 0.5) * (H * 0.04);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(flashX, flashY, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3D Perspective Grass Pitch
      const pitchGrad = ctx.createLinearGradient(0, H * 0.2, 0, H);
      pitchGrad.addColorStop(0, '#065f46');
      pitchGrad.addColorStop(0.4, '#047857');
      pitchGrad.addColorStop(1, '#022c22');
      ctx.fillStyle = pitchGrad;
      ctx.fillRect(0, H * 0.2, W, H * 0.8);

      // Perspective Grass Horizontal Stripes
      for (let y = H * 0.2; y < H; y += 22) {
        if (Math.floor(y / 22) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.fillRect(0, y, W, 11);
        }
      }

      // Goal Post dimensions
      const goalW = W * 0.55;
      const goalH = H * 0.42;
      const goalX = (W - goalW) / 2;
      const goalY = H * 0.22;

      // Goal Shadow on Grass
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(W / 2, goalY + goalH + 4, goalW / 2 + 10, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Goal Net HD Grid Depth
      ctx.save();
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = goalX; x <= goalX + goalW; x += 14) {
        ctx.moveTo(x, goalY);
        ctx.lineTo(x, goalY + goalH);
      }
      for (let y = goalY; y <= goalY + goalH; y += 14) {
        ctx.moveTo(goalX, y);
        ctx.lineTo(goalX + goalW, y);
      }
      // Diagonal Net Weave
      for (let d = -goalH; d < goalW; d += 20) {
        ctx.moveTo(goalX + Math.max(0, d), goalY);
        ctx.lineTo(goalX + Math.min(goalW, d + goalH), goalY + goalH);
      }
      ctx.stroke();
      ctx.restore();

      // 3D Metallic Goal Posts
      const postGrad = ctx.createLinearGradient(goalX, 0, goalX + goalW, 0);
      postGrad.addColorStop(0, '#f8fafc');
      postGrad.addColorStop(0.02, '#cbd5e1');
      postGrad.addColorStop(0.04, '#ffffff');
      postGrad.addColorStop(0.96, '#ffffff');
      postGrad.addColorStop(0.98, '#cbd5e1');
      postGrad.addColorStop(1, '#f8fafc');

      ctx.strokeStyle = postGrad;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeRect(goalX, goalY, goalW, goalH);

      // Inner Post Highlight Line
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(goalX + 3, goalY + 3, goalW - 6, goalH - 3);

      // Penalty Box Lines & Penalty Spot Arc
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      // Penalty Box Outline
      ctx.strokeRect(goalX - 30, goalY + goalH, goalW + 60, H * 0.38);
      // Penalty Arc Top
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.82, 50, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

      // Penalty Spot Dot & Glow
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.82, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.82, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Target Reticle (Where user is aiming)
      if (!isShooting) {
        const targetX = W / 2 + (aimX * (goalW / 2 - 20));
        const targetY = (goalY + goalH - 20) - (aimY * (goalH - 30));

        // Crosshair Lines across goal
        ctx.save();
        ctx.strokeStyle = superPowerActive ? 'rgba(234, 179, 8, 0.5)' : 'rgba(56, 189, 248, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);

        ctx.beginPath();
        ctx.moveTo(goalX, targetY);
        ctx.lineTo(goalX + goalW, targetY);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(targetX, goalY);
        ctx.lineTo(targetX, goalY + goalH);
        ctx.stroke();
        ctx.restore();

        // Aim Outer Circle & Pulse Glow
        ctx.save();
        ctx.beginPath();
        ctx.arc(targetX, targetY, 24, 0, Math.PI * 2);
        ctx.strokeStyle = superPowerActive ? '#eab308' : '#38bdf8';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.stroke();

        // Crosshair tick marks
        ctx.strokeStyle = superPowerActive ? '#fef08a' : '#7dd3fc';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(targetX - 30, targetY); ctx.lineTo(targetX - 18, targetY);
        ctx.moveTo(targetX + 18, targetY); ctx.lineTo(targetX + 30, targetY);
        ctx.moveTo(targetX, targetY - 30); ctx.lineTo(targetX, targetY - 18);
        ctx.moveTo(targetX, targetY + 18); ctx.lineTo(targetX, targetY + 30);
        ctx.stroke();

        // Center Glow Dot
        const dotGrad = ctx.createRadialGradient(targetX, targetY, 1, targetX, targetY, 8);
        dotGrad.addColorStop(0, '#ffffff');
        dotGrad.addColorStop(1, superPowerActive ? '#eab308' : '#38bdf8');
        ctx.fillStyle = dotGrad;
        ctx.beginPath();
        ctx.arc(targetX, targetY, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Trajectory preview curve
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(W / 2, H * 0.82);
        const curveControlX = W / 2 + (curve * 130);
        ctx.quadraticCurveTo(curveControlX, (H * 0.82 + targetY) / 2, targetX, targetY);
        ctx.strokeStyle = superPowerActive ? 'rgba(234, 179, 8, 0.8)' : 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.restore();
      }

      // Defender Wall (in Free Kick Mode)
      if (isFreeKickMode && !isShooting) {
        const wallX = W / 2 - 64;
        const wallY = H * 0.58;
        for (let i = 0; i < 4; i++) {
          const px = wallX + i * 34;

          // Shadow
          ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
          ctx.beginPath();
          ctx.ellipse(px + 12, wallY + 52, 12, 5, 0, 0, Math.PI * 2);
          ctx.fill();

          // Body Kit
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(px, wallY, 24, 50);
          ctx.fillStyle = '#ef4444'; // Red shirt
          ctx.fillRect(px + 2, wallY + 2, 20, 24);

          // Head
          ctx.fillStyle = '#fca5a5';
          ctx.beginPath();
          ctx.arc(px + 12, wallY - 6, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Goalkeeper Standby Mode
      if (!isShooting) {
        const keeperX = W / 2;
        const keeperY = goalY + goalH - 48;

        // Keeper Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath();
        ctx.ellipse(keeperX, keeperY + 48, 22, 7, 0, 0, Math.PI * 2);
        ctx.fill();

        // Keeper Body (Emerald Kit with gradient)
        const kitGrad = ctx.createLinearGradient(keeperX - 15, keeperY, keeperX + 15, keeperY + 42);
        kitGrad.addColorStop(0, '#10b981');
        kitGrad.addColorStop(1, '#047857');
        ctx.fillStyle = kitGrad;
        ctx.fillRect(keeperX - 15, keeperY, 30, 42);

        // Keeper Head & Hair
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(keeperX, keeperY - 10, 11, 0, Math.PI * 2);
        ctx.fill();

        // Keeper Gloves (High viz orange/white)
        ctx.fillStyle = '#f97316';
        ctx.fillRect(keeperX - 25, keeperY + 12, 10, 12);
        ctx.fillRect(keeperX + 15, keeperY + 12, 10, 12);
      }

      // HD Ball on Penalty Spot (when not shooting)
      if (!isShooting) {
        const ballX = W / 2;
        const ballY = H * 0.82;

        // Ball Ground Contact Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.beginPath();
        ctx.ellipse(ballX, ballY + 13, 16, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // 3D Sphere Ball Gradient
        const ball3D = ctx.createRadialGradient(ballX - 4, ballY - 4, 2, ballX, ballY, 15);
        ball3D.addColorStop(0, '#ffffff');
        ball3D.addColorStop(0.85, '#e2e8f0');
        ball3D.addColorStop(1, '#94a3b8');

        ctx.save();
        ctx.beginPath();
        ctx.arc(ballX, ballY, 15, 0, Math.PI * 2);
        ctx.fillStyle = ball3D;
        ctx.fill();
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Ball Pentagon Texture
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ballX, ballY, 6, 0, Math.PI * 2);
        ctx.fill();

        // Outer pentagon dots
        for (let a = 0; a < 5; a++) {
          const angle = (a * Math.PI * 2) / 5;
          const px = ballX + Math.cos(angle) * 11;
          const py = ballY + Math.sin(angle) * 11;
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.restore();
    };

    drawPitch();

  }, [aimX, aimY, curve, superPowerActive, isShooting, isFreeKickMode]);

  // Mouse & Touch Pointer Aiming & Shooting Handler
  const handleCanvasPointerMove = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (isShooting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();

    let clientX = 0;
    let clientY = 0;
    if ('touches' in e) {
      if (e.touches.length === 0) return;
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const logicalW = canvas.parentElement?.clientWidth || 800;
    const logicalH = 480;

    const mouseX = (clientX - rect.left) * (logicalW / rect.width);
    const mouseY = (clientY - rect.top) * (logicalH / rect.height);

    const W = logicalW;
    const H = logicalH;
    const goalW = W * 0.55;
    const goalH = H * 0.42;
    const goalY = H * 0.22;

    // Convert mouse position relative to goal frame
    const rawAimX = (mouseX - W / 2) / (goalW / 2 - 20);
    const rawAimY = ((goalY + goalH - 20) - mouseY) / (goalH - 30);

    // Clamp within reasonable range so user can aim precisely or slightly off-target
    const clampedX = Math.max(-1.15, Math.min(1.15, rawAimX));
    const clampedY = Math.max(-0.15, Math.min(1.15, rawAimY));

    setAimX(Number(clampedX.toFixed(2)));
    setAimY(Number(clampedY.toFixed(2)));
  };

  const handleCanvasPointerDown = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (isShooting) return;
    handleCanvasPointerMove(e);
    if (!isPowerGaugeActive) {
      setPower(10);
      setIsPowerGaugeActive(true);
    }
  };

  const handleCanvasPointerUp = () => {
    if (isShooting) return;
    if (isPowerGaugeActive) {
      handleTriggerShoot();
    }
  };

  // Global release listener so releasing mouse anywhere executes the shot
  useEffect(() => {
    const handleGlobalPointerUp = () => {
      if (isPowerGaugeActive && !isShooting) {
        handleTriggerShoot();
      }
    };
    window.addEventListener('pointerup', handleGlobalPointerUp);
    return () => window.removeEventListener('pointerup', handleGlobalPointerUp);
  }, [isPowerGaugeActive, isShooting]);

  // Execute Shoot Animation & Physics Logic
  const handleTriggerShoot = () => {
    if (isShooting) return;
    setIsPowerGaugeActive(false);
    setIsShooting(true);

    audio.playKick(power / 100);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.max(1, window.devicePixelRatio || 2);
    const logicalW = canvas.parentElement?.clientWidth || 800;
    const logicalH = 480;

    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;

    const W = logicalW;
    const H = logicalH;
    const goalW = W * 0.55;
    const goalH = H * 0.42;
    const goalX = (W - goalW) / 2;
    const goalY = H * 0.22;

    // Calculate final target coordinates
    const effectivePower = power + powerBonus;
    const targetX = W / 2 + (aimX * (goalW / 2 - 20)) + (curve * 40);
    const targetY = (goalY + goalH - 20) - (aimY * (goalH - 30));

    // Determine Keeper Jump
    const keeperGuessX = (Math.random() - 0.5) * 1.6; // -0.8 to +0.8
    const keeperX = W / 2 + (keeperGuessX * (goalW / 2));
    const keeperY = goalY + goalH - 40 - (aimY * (goalH * 0.5));

    // Check if keeper saves shot
    const distToKeeper = Math.hypot(targetX - keeperX, targetY - keeperY);
    let isSaved = false;

    if (!superPowerActive) {
      if (distToKeeper < 55) {
        isSaved = true;
      }
    } else {
      isSaved = false;
    }

    // Check if shot is over bar (power > 95)
    let isMissed = false;
    if (effectivePower > 95 && !superPowerActive) {
      isMissed = true;
    }

    // Particle Trail Pool for Super Power
    const particles: Array<{ x: number; y: number; vx: number; vy: number; alpha: number; size: number; color: string }> = [];

    // Animate ball movement along curve
    let progress = 0;
    const startX = W / 2;
    const startY = H * 0.82;

    const animateShot = () => {
      progress += 0.038 + (effectivePower / 2600);

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      // Night Sky & Stadium Backdrop
      const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.4);
      skyGrad.addColorStop(0, '#020617');
      skyGrad.addColorStop(0.5, '#0b1329');
      skyGrad.addColorStop(1, '#064e3b');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      // Floodlight Flare
      const leftLight = ctx.createRadialGradient(W * 0.15, 0, 5, W * 0.15, 0, 180);
      leftLight.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      leftLight.addColorStop(0.3, 'rgba(56, 189, 248, 0.2)');
      leftLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = leftLight;
      ctx.fillRect(0, 0, W, H);

      const rightLight = ctx.createRadialGradient(W * 0.85, 0, 5, W * 0.85, 0, 180);
      rightLight.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
      rightLight.addColorStop(0.3, 'rgba(56, 189, 248, 0.2)');
      rightLight.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rightLight;
      ctx.fillRect(0, 0, W, H);

      // Crowd & Pitch
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, H * 0.18, W, H * 0.05);

      const pitchGrad = ctx.createLinearGradient(0, H * 0.2, 0, H);
      pitchGrad.addColorStop(0, '#065f46');
      pitchGrad.addColorStop(0.4, '#047857');
      pitchGrad.addColorStop(1, '#022c22');
      ctx.fillStyle = pitchGrad;
      ctx.fillRect(0, H * 0.2, W, H * 0.8);

      for (let y = H * 0.2; y < H; y += 22) {
        if (Math.floor(y / 22) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
          ctx.fillRect(0, y, W, 11);
        }
      }

      // Net & 3D Goal Posts
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = goalX; x <= goalX + goalW; x += 14) {
        ctx.moveTo(x, goalY);
        ctx.lineTo(x, goalY + goalH);
      }
      for (let y = goalY; y <= goalY + goalH; y += 14) {
        ctx.moveTo(goalX, y);
        ctx.lineTo(goalX + goalW, y);
      }
      ctx.stroke();

      const postGrad = ctx.createLinearGradient(goalX, 0, goalX + goalW, 0);
      postGrad.addColorStop(0, '#f8fafc');
      postGrad.addColorStop(0.02, '#cbd5e1');
      postGrad.addColorStop(0.04, '#ffffff');
      postGrad.addColorStop(0.96, '#ffffff');
      postGrad.addColorStop(0.98, '#cbd5e1');
      postGrad.addColorStop(1, '#f8fafc');

      ctx.strokeStyle = postGrad;
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeRect(goalX, goalY, goalW, goalH);

      // Calculate current ball position along curved trajectory
      const controlX = startX + (curve * 150);
      const currX = (1 - progress) * (1 - progress) * startX + 2 * (1 - progress) * progress * controlX + progress * progress * targetX;
      const currY = (1 - progress) * (1 - progress) * startY + 2 * (1 - progress) * progress * ((startY + targetY) / 2 - 30) + progress * progress * (isMissed ? targetY - 70 : targetY);
      const ballRadius = Math.max(7, 15 * (1 - progress * 0.5));

      // Dynamic Ball Shadow on Grass
      const shadowX = currX;
      const shadowY = startY - (startY - (goalY + goalH)) * progress;
      const shadowRadiusX = Math.max(4, 16 * (1 - progress * 0.4));
      const shadowRadiusY = Math.max(2, 6 * (1 - progress * 0.4));
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0.08, 0.4 * (1 - progress * 0.6))})`;
      ctx.beginPath();
      ctx.ellipse(shadowX, shadowY, shadowRadiusX, shadowRadiusY, 0, 0, Math.PI * 2);
      ctx.fill();

      // Keeper Diving animation
      const currKeeperX = W / 2 + (keeperGuessX * (goalW / 2) * Math.min(1, progress * 1.2));
      const currKeeperY = goalY + goalH - 45 - (aimY * (goalH * 0.5) * Math.min(1, progress * 1.2));

      // Draw Keeper
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.beginPath();
      ctx.ellipse(currKeeperX, goalY + goalH, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const kitGrad = ctx.createLinearGradient(currKeeperX - 15, currKeeperY, currKeeperX + 15, currKeeperY + 42);
      kitGrad.addColorStop(0, '#10b981');
      kitGrad.addColorStop(1, '#047857');
      ctx.fillStyle = kitGrad;
      ctx.fillRect(currKeeperX - 15, currKeeperY, 30, 42);

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(currKeeperX, currKeeperY - 10, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f97316';
      ctx.fillRect(currKeeperX - 25, currKeeperY + 12, 10, 12);
      ctx.fillRect(currKeeperX + 15, currKeeperY + 12, 10, 12);
      ctx.restore();

      // Super Power / Fire Particle Trail
      if (superPowerActive) {
        for (let p = 0; p < 3; p++) {
          particles.push({
            x: currX + (Math.random() - 0.5) * 8,
            y: currY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            alpha: 1,
            size: Math.random() * 8 + 4,
            color: selectedHero === 'ronaldo' ? '#eab308' : '#38bdf8',
          });
        }
      }

      // Draw Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha -= 0.05;
        pt.size *= 0.95;
        if (pt.alpha <= 0) {
          particles.splice(i, 1);
        } else {
          ctx.save();
          ctx.globalAlpha = pt.alpha;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Draw Ball with 3D Sphere Shading & Rotation
      ctx.save();
      const ball3D = ctx.createRadialGradient(currX - ballRadius * 0.25, currY - ballRadius * 0.25, ballRadius * 0.1, currX, currY, ballRadius);
      ball3D.addColorStop(0, '#ffffff');
      ball3D.addColorStop(0.8, '#e2e8f0');
      ball3D.addColorStop(1, '#64748b');

      ctx.beginPath();
      ctx.arc(currX, currY, ballRadius, 0, Math.PI * 2);
      ctx.fillStyle = ball3D;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Rotating ball pattern
      const spinAngle = progress * Math.PI * 5;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(currX + Math.cos(spinAngle) * (ballRadius * 0.3), currY + Math.sin(spinAngle) * (ballRadius * 0.3), ballRadius * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.restore();

      if (progress < 1) {
        requestAnimationFrame(animateShot);
      } else {
        // Shot finished
        setIsShooting(false);
        setShotCount((prev) => prev + 1);

        if (isSaved) {
          setLastShotResult('saved');
          audio.playPostClang();
          setStreak(0);
          fetchCommentary('miss', 'Вратарь совершил невероятный сейв!');
        } else if (isMissed) {
          setLastShotResult('missed');
          audio.playPostClang();
          setStreak(0);
          fetchCommentary('miss', 'Мяч улетел выше ворот!');
        } else {
          // GOAL!
          const isTopCorner = aimY > 0.7 && Math.abs(aimX) > 0.5;
          const resultType = isTopCorner || superPowerActive ? 'superGoal' : 'goal';
          setLastShotResult(resultType);
          setGoalsScored((prev) => prev + 1);
          setStreak((prev) => prev + 1);

          audio.playGoalCelebration();
          if (selectedHero === 'ronaldo') audio.playSuiSound();
          else audio.playMagicChime();

          confetti({
            particleCount: superPowerActive ? 120 : 70,
            spread: 80,
            origin: { y: 0.6 },
          });

          const ballsEarned = resultType === 'superGoal' ? 30 : 15;
          onGoalScored(ballsEarned);

          fetchCommentary(
            resultType === 'superGoal' ? 'superGoal' : 'goal',
            isTopCorner ? 'Шедевральный удар в самую девятку!' : 'Фантастический гол!'
          );
        }

        setSuperPowerActive(false);
      }
    };

    requestAnimationFrame(animateShot);
  };

  const fetchCommentary = async (eventType: string, details: string) => {
    setIsLoadingCommentary(true);
    try {
      const res = await fetch('/api/commentary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hero: selectedHero,
          eventType,
          eventDetails: details,
          score: `${goalsScored + (eventType === 'goal' || eventType === 'superGoal' ? 1 : 0)}:${shotCount + 1 - goalsScored}`
        })
      });
      const data = await res.json();
      if (data.commentary) {
        setCommentary(data.commentary);
      }
    } catch {
      setCommentary('ГО-О-О-О-Л! Потрясающее мастерство от нашей футбольной легенды!');
    } finally {
      setIsLoadingCommentary(false);
    }
  };

  const handleStartPowerGauge = () => {
    if (isShooting) return;
    setIsPowerGaugeActive(true);
  };

  const handleActivateSuperMove = () => {
    if (isShooting) return;
    setSuperPowerActive(true);
    if (selectedHero === 'ronaldo') {
      audio.playSuiSound();
    } else {
      audio.playMagicChime();
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 flex flex-col gap-5 text-white font-sans">
      {/* Top Banner Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Ударов / Голов</span>
            <span className="text-xl font-black text-yellow-400 font-mono">
              {goalsScored} / {shotCount}
            </span>
          </div>
          <Award className="w-5 h-5 text-yellow-400 opacity-80" />
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Серия Голов</span>
            <span className="text-xl font-black text-emerald-400 font-mono">
              🔥 x{streak}
            </span>
          </div>
          <Trophy className="w-5 h-5 text-emerald-400 opacity-80" />
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Режим Игры</span>
            <span className="text-xs font-black uppercase text-yellow-400">
              {isFreeKickMode ? 'Штрафной' : 'Пенальти'}
            </span>
          </div>
          <button
            onClick={() => setIsFreeKickMode(!isFreeKickMode)}
            className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-black tracking-wider uppercase text-yellow-400 border border-white/10 transition-colors"
          >
            Сменить
          </button>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 flex items-center justify-between shadow-lg">
          <div>
            <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Герой на Поле</span>
            <span className="text-xs font-black uppercase text-yellow-400 flex items-center gap-1.5">
              <span>{hero.name}</span>
              <span>{hero.flagEmoji}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Main Canvas Penalty Field */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#050505] shadow-2xl select-none">
        <canvas
          ref={canvasRef}
          onMouseMove={handleCanvasPointerMove}
          onMouseDown={handleCanvasPointerDown}
          onMouseUp={handleCanvasPointerUp}
          onTouchMove={handleCanvasPointerMove}
          onTouchStart={handleCanvasPointerDown}
          onTouchEnd={handleCanvasPointerUp}
          className="w-full block cursor-crosshair active:cursor-crosshair"
        />

        {/* Mouse Aiming & Shooting Helper Overlay */}
        {!isShooting && (
          <div className="absolute bottom-3 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
            <div className="bg-black/80 backdrop-blur-md border border-yellow-500/40 px-3.5 py-1.5 rounded-xl text-[11px] font-extrabold text-yellow-400 flex items-center gap-2 shadow-lg">
              <span>🎯 Наведи мышью ➔ Зажми кнопку для силы ➔ Отпусти для мгновенного удара!</span>
            </div>
            <div className="hidden sm:flex items-center gap-2 bg-black/80 backdrop-blur-md border border-white/10 px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold text-zinc-300 shadow-lg">
              <span className="text-zinc-500">Прицел:</span>
              <span className="text-yellow-400">X: {aimX > 0 ? `+${aimX}` : aimX}</span>
              <span className="text-yellow-400">Y: {aimY > 0 ? `+${aimY}` : aimY}</span>
            </div>
          </div>
        )}

        {/* Live Commentary Overlay */}
        <div className="absolute top-4 left-4 right-4 bg-black/60 backdrop-blur-md border border-yellow-500/30 rounded-xl p-3.5 shadow-2xl flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center shrink-0">
            🎙️
          </div>
          <div className="flex-1">
            <span className="text-[10px] font-black uppercase text-yellow-400 tracking-widest block">
              Прямой Эфир • AI Комментатор
            </span>
            <p className="text-xs sm:text-sm font-semibold text-zinc-200">
              {isLoadingCommentary ? 'Комментатор обдумывает момент...' : commentary}
            </p>
          </div>
        </div>

        {/* Shot Result Alert */}
        {lastShotResult && lastShotResult !== 'goal' && lastShotResult !== 'superGoal' && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-20 pointer-events-none">
            <div className="text-center animate-bounce">
              {lastShotResult === 'saved' && (
                <div className="text-2xl md:text-4xl font-black text-rose-500 uppercase tracking-wider skew-x-[-12deg] italic">
                  СЕЙВ ВРАТАРЯ! 🧤
                </div>
              )}
              {lastShotResult === 'missed' && (
                <div className="text-2xl md:text-4xl font-black text-zinc-400 uppercase tracking-wider skew-x-[-12deg] italic">
                  МИМО ВОРОТ! 💨
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Aiming & Shooting Controls */}
      <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-5 shadow-2xl grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left: Direction / Aim Control */}
        <div className="space-y-3">
          <label className="text-[11px] font-black text-yellow-400 uppercase tracking-widest block">
            1. Направление Удара:
          </label>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
            <button
              onClick={() => { setAimX(-0.8); setAimY(0.8); }}
              className={`p-2.5 rounded-xl border text-[11px] font-bold uppercase transition-all ${
                aimX === -0.8 && aimY === 0.8
                  ? 'bg-yellow-500 text-black border-yellow-400 font-extrabold shadow-lg'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              Л. Девятка
            </button>
            <button
              onClick={() => { setAimX(0); setAimY(0.9); }}
              className={`p-2.5 rounded-xl border text-[11px] font-bold uppercase transition-all ${
                aimX === 0 && aimY === 0.9
                  ? 'bg-yellow-500 text-black border-yellow-400 font-extrabold shadow-lg'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              В. Центр
            </button>
            <button
              onClick={() => { setAimX(0.8); setAimY(0.8); }}
              className={`p-2.5 rounded-xl border text-[11px] font-bold uppercase transition-all ${
                aimX === 0.8 && aimY === 0.8
                  ? 'bg-yellow-500 text-black border-yellow-400 font-extrabold shadow-lg'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              П. Девятка
            </button>

            <button
              onClick={() => { setAimX(-0.7); setAimY(0.2); }}
              className={`p-2.5 rounded-xl border text-[11px] font-bold uppercase transition-all ${
                aimX === -0.7 && aimY === 0.2
                  ? 'bg-yellow-500 text-black border-yellow-400 font-extrabold shadow-lg'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              Л. Низ
            </button>
            <button
              onClick={() => { setAimX(0); setAimY(0.2); }}
              className={`p-2.5 rounded-xl border text-[11px] font-bold uppercase transition-all ${
                aimX === 0 && aimY === 0.2
                  ? 'bg-yellow-500 text-black border-yellow-400 font-extrabold shadow-lg'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              По Центру
            </button>
            <button
              onClick={() => { setAimX(0.7); setAimY(0.2); }}
              className={`p-2.5 rounded-xl border text-[11px] font-bold uppercase transition-all ${
                aimX === 0.7 && aimY === 0.2
                  ? 'bg-yellow-500 text-black border-yellow-400 font-extrabold shadow-lg'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10'
              }`}
            >
              П. Низ
            </button>
          </div>
        </div>

        {/* Center: Curve Trajectory Selector */}
        <div className="space-y-3">
          <label className="text-[11px] font-black text-sky-400 uppercase tracking-widest block">
            2. Подкрутка Мяча:
          </label>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-zinc-400 font-bold uppercase">Влево</span>
            <input
              type="range"
              min="-1"
              max="1"
              step="0.1"
              value={curve}
              onChange={(e) => setCurve(parseFloat(e.target.value))}
              className="w-full accent-yellow-400 bg-white/10 h-2 rounded-lg cursor-pointer"
            />
            <span className="text-[11px] text-zinc-400 font-bold uppercase">Вправо</span>
          </div>
          <p className="text-[11px] text-zinc-400 text-center font-mono">
            {curve === 0 ? 'Прямой удар' : curve < 0 ? 'Крученый влево' : 'Крученый вправо'}
          </p>

          {/* Super Ability Activation Button */}
          <button
            onClick={handleActivateSuperMove}
            disabled={superPowerActive || isShooting}
            className={`w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all border ${
              superPowerActive
                ? 'bg-yellow-500 text-black border-yellow-400 animate-pulse shadow-[0_0_15px_rgba(234,179,8,0.5)]'
                : 'bg-white/5 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/20'
            }`}
          >
            {selectedHero === 'ronaldo' ? <Zap className="w-4 h-4 text-yellow-400" /> : <Sparkles className="w-4 h-4 text-sky-400" />}
            <span>
              {superPowerActive
                ? `АКТИВИРОВАНО: ${hero.signatureMove.nameRu}`
                : `Суперудар: ${hero.signatureMove.nameRu}`}
            </span>
          </button>
        </div>

        {/* Right: Power Gauge & Shoot Button */}
        <div className="space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center text-xs font-bold text-zinc-300 mb-1">
              <span className="uppercase text-[11px] text-zinc-400 tracking-wider">Сила Удара:</span>
              <span className="font-mono text-yellow-400 font-bold">{Math.round(power)}%</span>
            </div>
            {/* Power meter bar */}
            <div className="w-full h-3.5 bg-black/60 rounded-full overflow-hidden border border-white/10 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-75 ${
                  power > 92 ? 'bg-rose-500' : power > 70 ? 'bg-yellow-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${power}%` }}
              />
            </div>
          </div>

          {!isPowerGaugeActive ? (
            <button
              onClick={handleStartPowerGauge}
              disabled={isShooting}
              id="aim-and-shoot-start-btn"
              className="w-full py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-black text-sm uppercase tracking-widest transition-transform active:scale-95 shadow-lg"
            >
              1. Зажать Силу Удара
            </button>
          ) : (
            <button
              onClick={handleTriggerShoot}
              id="shoot-now-btn"
              className="w-full py-3.5 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-black font-black text-sm uppercase tracking-widest shadow-[0_0_20px_rgba(234,179,8,0.6)] animate-pulse transition-transform active:scale-95"
            >
              2. БИТЬ ПО ВОРОТАМ!
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
