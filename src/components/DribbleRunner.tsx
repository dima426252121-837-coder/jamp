import React, { useRef, useState, useEffect } from 'react';
import { HeroId, KitId } from '../types';
import { HEROES_DATA } from '../data/heroesData';
import { audio } from '../utils/audio';
import { Play, RotateCcw, Zap, Sparkles, Award, Footprints, ShieldAlert } from 'lucide-react';

interface DribbleRunnerProps {
  selectedHero: HeroId;
  selectedKit: KitId;
  speedBonus: number;
  staminaBonus: number;
  onCoinsCollected: (coins: number) => void;
}

export const DribbleRunner: React.FC<DribbleRunnerProps> = ({
  selectedHero,
  selectedKit,
  speedBonus,
  staminaBonus,
  onCoinsCollected,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hero = HEROES_DATA[selectedHero];

  // Game state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [distance, setDistance] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [lives, setLives] = useState<number>(3);
  const [scoreMultiplier, setScoreMultiplier] = useState<number>(1);
  const [highScore, setHighScore] = useState<number>(0);

  // Player position lane: -1 (Left), 0 (Center), +1 (Right)
  const laneRef = useRef<number>(0);
  const isJumpingRef = useRef<boolean>(false);
  const isFeintingRef = useRef<boolean>(false);

  useEffect(() => {
    const saved = localStorage.getItem('dribble_high_score');
    if (saved) setHighScore(parseInt(saved, 10));
  }, []);

  const handleStartGame = () => {
    laneRef.current = 0;
    isJumpingRef.current = false;
    isFeintingRef.current = false;

    setDistance(0);
    setCoins(0);
    setLives(3);
    setIsGameOver(false);
    setIsPlaying(true);

    audio.playWhistle();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying || isGameOver) return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        if (laneRef.current > -1) {
          laneRef.current -= 1;
          audio.playKick(0.2);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        if (laneRef.current < 1) {
          laneRef.current += 1;
          audio.playKick(0.2);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (!isJumpingRef.current) {
          isJumpingRef.current = true;
          audio.playKick(0.6);
          setTimeout(() => {
            isJumpingRef.current = false;
          }, 600);
        }
      } else if (e.key === 'e' || e.key === 'E' || e.key === 'Shift') {
        if (!isFeintingRef.current) {
          isFeintingRef.current = true;
          if (selectedHero === 'ronaldo') audio.playSuiSound();
          else audio.playMagicChime();
          setTimeout(() => {
            isFeintingRef.current = false;
          }, 800);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isGameOver, selectedHero]);

  // Main Canvas Runner Game Loop
  useEffect(() => {
    if (!isPlaying || isGameOver) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.max(1, window.devicePixelRatio || 2);
    const logicalW = canvas.parentElement?.clientWidth || 800;
    const logicalH = 500;

    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;

    const W = logicalW;
    const H = logicalH;

    const laneXPositions = [W * 0.25, W * 0.5, W * 0.75];

    // Obstacles and Golden Balls list
    interface Obstacle {
      id: number;
      lane: number;
      y: number;
      type: 'defender' | 'tackle' | 'cone';
      speed: number;
    }

    interface Coin {
      id: number;
      lane: number;
      y: number;
    }

    let obstacles: Obstacle[] = [];
    let coinItems: Coin[] = [];

    let currentDist = 0;
    let localCoins = 0;
    let localLives = 3;
    let animId: number;
    let frameCount = 0;

    const gameLoop = () => {
      frameCount++;
      currentDist += 0.8 + (speedBonus * 0.05);
      setDistance(Math.floor(currentDist));

      // Spawn Obstacles
      if (frameCount % 65 === 0) {
        const lane = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
        const types: ('defender' | 'tackle' | 'cone')[] = ['defender', 'tackle', 'cone'];
        obstacles.push({
          id: Date.now() + Math.random(),
          lane,
          y: -50,
          type: types[Math.floor(Math.random() * types.length)],
          speed: 4 + Math.min(6, currentDist / 100),
        });
      }

      // Spawn Coins
      if (frameCount % 40 === 0) {
        const lane = Math.floor(Math.random() * 3) - 1;
        coinItems.push({
          id: Date.now() + Math.random(),
          lane,
          y: -40,
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      // Pitch Grass Base Gradient
      const pitchGrad = ctx.createLinearGradient(0, 0, 0, H);
      pitchGrad.addColorStop(0, '#065f46');
      pitchGrad.addColorStop(0.5, '#047857');
      pitchGrad.addColorStop(1, '#022c22');
      ctx.fillStyle = pitchGrad;
      ctx.fillRect(0, 0, W, H);

      // Pitch Stripes moving down
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      const stripeY = (frameCount * 6) % 60;
      for (let y = -60 + stripeY; y < H; y += 60) {
        ctx.fillRect(0, y, W, 30);
      }

      // Pitch Lane Lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([15, 15]);
      ctx.lineDashOffset = -frameCount * 5;
      ctx.beginPath();
      ctx.moveTo(W * 0.375, 0);
      ctx.lineTo(W * 0.375, H);
      ctx.moveTo(W * 0.625, 0);
      ctx.lineTo(W * 0.625, H);
      ctx.stroke();
      ctx.setLineDash([]);

      // Move & Draw Coins
      coinItems.forEach((c) => {
        c.y += 4 + Math.min(6, currentDist / 100);
        const x = laneXPositions[c.lane + 1];

        // Draw Golden Ball Coin
        ctx.save();
        const coinGlow = ctx.createRadialGradient(x, c.y, 2, x, c.y, 16);
        coinGlow.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
        coinGlow.addColorStop(0.6, 'rgba(234, 179, 8, 0.5)');
        coinGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = coinGlow;
        ctx.beginPath();
        ctx.arc(x, c.y, 16, 0, Math.PI * 2);
        ctx.fill();

        const gold3D = ctx.createRadialGradient(x - 3, c.y - 3, 1, x, c.y, 12);
        gold3D.addColorStop(0, '#fef08a');
        gold3D.addColorStop(0.7, '#eab308');
        gold3D.addColorStop(1, '#a16207');

        ctx.beginPath();
        ctx.arc(x, c.y, 12, 0, Math.PI * 2);
        ctx.fillStyle = gold3D;
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#78350f';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚽', x, c.y);
        ctx.restore();
      });

      // Move & Draw Obstacles
      obstacles.forEach((ob) => {
        ob.y += ob.speed;
        const x = laneXPositions[ob.lane + 1];

        // Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(x, ob.y + 18, 18, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        if (ob.type === 'defender') {
          // Opponent defender in blue kit
          const devGrad = ctx.createLinearGradient(x - 18, ob.y - 25, x + 18, ob.y + 20);
          devGrad.addColorStop(0, '#1d4ed8');
          devGrad.addColorStop(1, '#1e3a8a');

          ctx.fillStyle = devGrad;
          ctx.fillRect(x - 18, ob.y - 25, 36, 42);

          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(x, ob.y - 32, 10, 0, Math.PI * 2);
          ctx.fill();
        } else if (ob.type === 'tackle') {
          // Low sliding tackle
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(x - 28, ob.y - 12, 56, 24);
        } else {
          // Cone obstacle
          const coneGrad = ctx.createLinearGradient(x, ob.y - 20, x, ob.y + 15);
          coneGrad.addColorStop(0, '#f97316');
          coneGrad.addColorStop(1, '#c2410c');

          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.moveTo(x, ob.y - 20);
          ctx.lineTo(x - 16, ob.y + 15);
          ctx.lineTo(x + 16, ob.y + 15);
          ctx.closePath();
          ctx.fill();
        }
      });

      // Draw Player Hero (Ronaldo or Messi)
      const playerLaneIndex = laneRef.current + 1; // 0, 1, 2
      const playerX = laneXPositions[playerLaneIndex];
      const playerBaseY = H * 0.78;
      const playerY = isJumpingRef.current ? playerBaseY - 60 : playerBaseY;

      // Player Shadow
      ctx.fillStyle = `rgba(0, 0, 0, ${isJumpingRef.current ? 0.15 : 0.4})`;
      ctx.beginPath();
      ctx.ellipse(playerX, playerBaseY + 22, isJumpingRef.current ? 14 : 24, isJumpingRef.current ? 5 : 8, 0, 0, Math.PI * 2);
      ctx.fill();

      // Hero Aura / Feint Effect
      if (isFeintingRef.current) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(playerX, playerY, 34, 0, Math.PI * 2);
        ctx.fillStyle = selectedHero === 'ronaldo' ? 'rgba(245, 158, 11, 0.45)' : 'rgba(56, 189, 248, 0.45)';
        ctx.fill();
        ctx.restore();
      }

      // Hero Body
      ctx.save();
      const heroKitGrad = ctx.createLinearGradient(playerX - 20, playerY - 30, playerX + 20, playerY + 20);
      if (selectedHero === 'ronaldo') {
        heroKitGrad.addColorStop(0, '#f43f5e');
        heroKitGrad.addColorStop(1, '#9f1239');
      } else {
        heroKitGrad.addColorStop(0, '#38bdf8');
        heroKitGrad.addColorStop(1, '#0369a1');
      }
      ctx.fillStyle = heroKitGrad;
      ctx.fillRect(playerX - 20, playerY - 30, 40, 50);

      // Hero Number
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(hero.number.toString(), playerX, playerY - 5);

      // Hero Head
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(playerX, playerY - 38, 12, 0, Math.PI * 2);
      ctx.fill();

      // Ball in front of player with 3D sphere texture & spin
      const ballX = playerX;
      const ballY = playerY + 28;
      const ballRadius = 11;

      const ball3D = ctx.createRadialGradient(ballX - 3, ballY - 3, 1, ballX, ballY, ballRadius);
      ball3D.addColorStop(0, '#ffffff');
      ball3D.addColorStop(0.8, '#e2e8f0');
      ball3D.addColorStop(1, '#64748b');

      ctx.beginPath();
      ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
      ctx.fillStyle = ball3D;
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const spinAngle = frameCount * 0.2;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(ballX + Math.cos(spinAngle) * 3, ballY + Math.sin(spinAngle) * 3, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
      ctx.restore();

      // Collision Detection - Coins
      coinItems = coinItems.filter((c) => {
        const x = laneXPositions[c.lane + 1];
        const distToPlayer = Math.hypot(x - playerX, c.y - playerY);
        if (distToPlayer < 32) {
          localCoins += 1;
          setCoins(localCoins);
          audio.playCoin();
          onCoinsCollected(10);
          return false;
        }
        return c.y < H + 50;
      });

      // Collision Detection - Obstacles
      obstacles = obstacles.filter((ob) => {
        const x = laneXPositions[ob.lane + 1];
        const distToPlayer = Math.hypot(x - playerX, ob.y - playerY);

        // Can bypass sliding tackle if jumping, or bypass defender if feinting!
        const isSafe = (ob.type === 'tackle' && isJumpingRef.current) || (isFeintingRef.current);

        if (distToPlayer < 35 && !isSafe) {
          localLives -= 1;
          setLives(localLives);
          audio.playPostClang();

          if (localLives <= 0) {
            setIsGameOver(true);
            setIsPlaying(false);
            audio.playWhistle();

            if (currentDist > highScore) {
              setHighScore(Math.floor(currentDist));
              localStorage.setItem('dribble_high_score', Math.floor(currentDist).toString());
            }
          }
          return false;
        }
        return ob.y < H + 50;
      });

      if (!isGameOver) {
        animId = requestAnimationFrame(gameLoop);
      }
    };

    animId = requestAnimationFrame(gameLoop);

    return () => cancelAnimationFrame(animId);
  }, [isPlaying, isGameOver, speedBonus, selectedHero, onCoinsCollected, highScore]);

  return (
    <div className="max-w-4xl mx-auto p-4 flex flex-col gap-5 text-white font-sans">
      {/* Top HUD */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 shadow-lg">
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Дистанция</span>
          <span className="text-xl font-black text-yellow-400 font-mono">{distance} м</span>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 shadow-lg">
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Золотые Мячи</span>
          <span className="text-xl font-black text-yellow-300 font-mono">⚽ {coins}</span>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 shadow-lg">
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Жизни Игрока</span>
          <span className="text-xl font-black text-rose-400 font-mono">
            {'❤️'.repeat(Math.max(0, lives))}
          </span>
        </div>

        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-3.5 shadow-lg">
          <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-extrabold block">Рекорд</span>
          <span className="text-xl font-black text-emerald-400 font-mono">{highScore} м</span>
        </div>
      </div>

      {/* Main Canvas Field */}
      <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#050505] shadow-2xl min-h-[400px]">
        {!isPlaying && !isGameOver && (
          <div className="absolute inset-0 z-20 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
            <div className="w-14 h-14 rounded-2xl bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center mb-4">
              <Footprints className="w-7 h-7 text-yellow-400" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-wider mb-2 skew-x-[-12deg] italic">
              Бесконечный Дриблинг {hero.nickname}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-300 max-w-md mb-6 leading-relaxed">
              Обводи защитников, прыгай через подкаты и собирай Золотые Мячи!
            </p>

            <div className="bg-white/5 backdrop-blur-md p-4 rounded-xl border border-white/10 max-w-sm w-full mb-6 text-left text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 font-bold uppercase text-[11px] tracking-wider">⬅️ ➡️ Стрелки:</span>
                <span className="text-yellow-400 font-mono font-bold">Смена Дорожки</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 font-bold uppercase text-[11px] tracking-wider">⬆️ Пробел / Вверх:</span>
                <span className="text-yellow-400 font-mono font-bold">Прыжок</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400 font-bold uppercase text-[11px] tracking-wider">Shift / E:</span>
                <span className="text-yellow-400 font-mono font-bold">Фирменный Финт</span>
              </div>
            </div>

            <button
              onClick={handleStartGame}
              id="start-dribble-btn"
              className="px-8 py-3.5 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-black font-black text-sm uppercase tracking-widest shadow-[0_0_20px_rgba(234,179,8,0.5)] transition-transform active:scale-95"
            >
              Старт Забега
            </button>
          </div>
        )}

        {isGameOver && (
          <div className="absolute inset-0 z-20 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mb-4">
              <ShieldAlert className="w-7 h-7 text-rose-400" />
            </div>
            <h2 className="text-3xl font-black text-rose-400 uppercase tracking-wider mb-2 skew-x-[-12deg] italic">
              Забег Окончен!
            </h2>
            <p className="text-sm text-zinc-300 font-mono mb-6">
              Результат: <span className="text-yellow-400 font-bold">{distance} м</span> • Собрано: <span className="text-yellow-300 font-bold">{coins} ⚽</span>
            </p>

            <button
              onClick={handleStartGame}
              id="restart-dribble-btn"
              className="px-8 py-3.5 rounded-xl bg-yellow-500 hover:bg-yellow-400 text-black font-black text-sm uppercase tracking-widest shadow-[0_0_20px_rgba(234,179,8,0.5)] transition-transform active:scale-95"
            >
              Играть Снова
            </button>
          </div>
        )}

        <canvas ref={canvasRef} className="w-full block" />
      </div>

      {/* On-Screen Mobile Touch Controls */}
      <div className="grid grid-cols-4 gap-2 text-center text-xs font-bold sm:hidden">
        <button
          onClick={() => {
            if (laneRef.current > -1) laneRef.current -= 1;
          }}
          className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-white font-black text-base active:bg-white/20"
        >
          ⬅️
        </button>

        <button
          onClick={() => {
            if (!isJumpingRef.current) {
              isJumpingRef.current = true;
              setTimeout(() => { isJumpingRef.current = false; }, 600);
            }
          }}
          className="p-3.5 rounded-xl bg-yellow-500 text-black font-black text-xs uppercase tracking-wider active:bg-yellow-400"
        >
          ПРОБЕЛ ⬆️
        </button>

        <button
          onClick={() => {
            if (!isFeintingRef.current) {
              isFeintingRef.current = true;
              setTimeout(() => { isFeintingRef.current = false; }, 800);
            }
          }}
          className="p-3.5 rounded-xl bg-sky-500 text-white font-black text-xs uppercase tracking-wider active:bg-sky-400"
        >
          ФИНТ ✨
        </button>

        <button
          onClick={() => {
            if (laneRef.current < 1) laneRef.current += 1;
          }}
          className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-white font-black text-base active:bg-white/20"
        >
          ➡️
        </button>
      </div>
    </div>
  );
};
