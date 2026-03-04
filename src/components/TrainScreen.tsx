import { useCallback, useRef, useState, useEffect, useMemo } from "react";
import { generateHand } from "../data/hand-generator";
import { isStrongHand, SUIT_SYMBOLS, SUIT_COLORS, RANKS } from "../data/ranges";
import type { HandResult, Rank } from "../data/types";

interface Props {
  sessionCount: number;
  onResult: (result: HandResult) => void;
}

// ── Rank value for intensity calculation ──
const RANK_VALUE: Record<Rank, number> = {
  A: 14, K: 13, Q: 12, J: 11, T: 10,
  "9": 9, "8": 8, "7": 7, "6": 6, "5": 5, "4": 4, "3": 3, "2": 2,
};

// sum range: 4 (2+2) .. 28 (A+A)  →  normalized 0..1
function handSum(r1: Rank, r2: Rank) {
  return RANK_VALUE[r1] + RANK_VALUE[r2];
}
function betIntensity(r1: Rank, r2: Rank) {
  return (handSum(r1, r2) - 4) / 24; // high cards → 1
}
function foldIntensity(r1: Rank, r2: Rank) {
  return 1 - (handSum(r1, r2) - 4) / 24; // low cards → 1
}

// ── Random helpers ──
function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}
function randSign() {
  return Math.random() < 0.5 ? -1 : 1;
}

// ── Chip templates (visual only, position is generated) ──
const CHIP_TEMPLATES = [
  { value: "$5", color: "#16A34A", inner: "#15803D" },
  { value: "$25", color: "#DC2626", inner: "#B91C1C" },
  { value: "$10", color: "#2563EB", inner: "#1D4ED8" },
  { value: "$50", color: "#1E1E1E", inner: "#111111" },
  { value: "$100", color: "#7C3AED", inner: "#6D28D9" },
];

interface GeneratedChip {
  value: string;
  color: string;
  inner: string;
  size: number;
  x: number;
  y: number;
  rotation: number;
  delay: number;
  floatY: number;
  floatDur: number;
}

interface GeneratedMuck {
  w: number;
  h: number;
  x: number;
  y: number;
  rotation: number;
  delay: number;
  floatY: number;
  floatDur: number;
}

function generateChips(intensity: number): GeneratedChip[] {
  // intensity 0..1 controls: distance, size, count, float amplitude
  const scale = 0.5 + intensity * 0.5; // 0.5 .. 1.0
  const count = Math.round(3 + intensity * 4); // 3..7

  const chips: GeneratedChip[] = [];
  for (let i = 0; i < count; i++) {
    const tpl = CHIP_TEMPLATES[i % CHIP_TEMPLATES.length];
    const dist = (80 + rand(0, 80)) * scale;
    const angle = rand(0, Math.PI * 2);
    chips.push({
      ...tpl,
      size: Math.round((84 + rand(0, 40)) * scale),
      x: Math.round(Math.cos(angle) * dist),
      y: Math.round(Math.sin(angle) * dist),
      rotation: Math.round(rand(-40, 40)),
      delay: i * rand(0.02, 0.06),
      floatY: rand(-8, 8) * scale,
      floatDur: rand(2, 3.5),
    });
  }
  return chips;
}

function generateMucks(intensity: number): GeneratedMuck[] {
  const scale = 0.5 + intensity * 0.5;
  const count = Math.round(3 + intensity * 4); // 3..7

  const mucks: GeneratedMuck[] = [];
  for (let i = 0; i < count; i++) {
    const dist = (80 + rand(0, 80)) * scale;
    const angle = rand(0, Math.PI * 2);
    const baseW = Math.round((72 + rand(0, 36)) * scale);
    mucks.push({
      w: baseW,
      h: Math.round(baseW * 1.38),
      x: Math.round(Math.cos(angle) * dist),
      y: Math.round(Math.sin(angle) * dist),
      rotation: Math.round(rand(-45, 45)),
      delay: i * rand(0.02, 0.06),
      floatY: rand(-7, 7) * scale,
      floatDur: rand(2, 3.5),
    });
  }
  return mucks;
}

// ── Inject keyframes once ──
let stylesInjected = false;
function injectStyles() {
  if (stylesInjected) return;
  stylesInjected = true;
  const style = document.createElement("style");
  style.textContent = `
    @keyframes chip-burst {
      0% { transform: translate(0, 0) scale(0) rotate(0deg); opacity: 0; }
      60% { opacity: 1; }
      80% { transform: translate(var(--tx), var(--ty)) scale(1.15) rotate(var(--rot)); opacity: 1; }
      100% { transform: translate(var(--tx), var(--ty)) scale(1) rotate(var(--rot)); opacity: 1; }
    }
    @keyframes float-y {
      0%, 100% { transform: translate(var(--tx), var(--ty)) scale(1) rotate(var(--rot)); }
      50% { transform: translate(var(--tx), calc(var(--ty) + var(--float-y))) scale(1) rotate(var(--rot)); }
    }
    @keyframes muck-burst {
      0% { transform: translate(0, 0) scale(0) rotate(0deg); opacity: 0; }
      50% { opacity: 0.9; }
      75% { transform: translate(var(--tx), calc(var(--ty) - 15px)) scale(1.1) rotate(calc(var(--rot) + 8deg)); opacity: 1; }
      100% { transform: translate(var(--tx), var(--ty)) scale(1) rotate(var(--rot)); opacity: 1; }
    }
    @keyframes muck-float {
      0%, 100% { transform: translate(var(--tx), var(--ty)) scale(1) rotate(var(--rot)); }
      50% { transform: translate(var(--tx), calc(var(--ty) + var(--float-y))) scale(1) rotate(calc(var(--rot) + 3deg)); }
    }
  `;
  document.head.appendChild(style);
}

// ── Sub-components ──

function MuckCard({ w, h, x, y, rotation, delay, floatY, floatDur, mounted }: GeneratedMuck & { mounted: boolean }) {
  return (
    <div
      className="absolute"
      style={{
        left: "50%",
        top: "50%",
        width: w,
        height: h,
        marginLeft: -w / 2,
        marginTop: -h / 2,
        "--tx": `${x}px`,
        "--ty": `${y}px`,
        "--rot": `${rotation}deg`,
        "--float-y": `${floatY}px`,
        animation: mounted
          ? `muck-burst 0.4s cubic-bezier(0.34,1.56,0.64,1) ${delay}s both, muck-float ${floatDur}s ease-in-out ${delay + 0.4}s infinite`
          : "none",
        opacity: mounted ? undefined : 0,
      } as React.CSSProperties}
    >
      <div
        className="h-full w-full"
        style={{
          borderRadius: 8,
          background: "linear-gradient(135deg, #1E1E1E 0%, #2A2A2A 50%, #1E1E1E 100%)",
          border: "2px solid #3F3F46",
          boxShadow: "2px 4px 12px rgba(0,0,0,0.35), 0 1px 3px rgba(0,0,0,0.2)",
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          className="absolute inset-[3px] rounded-[5px]"
          style={{
            border: "1px solid #4A4A4A",
            backgroundImage:
              "repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(255,255,255,0.04) 4px, rgba(255,255,255,0.04) 5px)," +
              "repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(255,255,255,0.04) 4px, rgba(255,255,255,0.04) 5px)",
          }}
        />
        <div
          className="absolute rounded-full"
          style={{
            width: w * 0.35,
            height: w * 0.35,
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            border: "1.5px solid #555",
            background: "radial-gradient(circle, #3F3F46, #27272A)",
          }}
        />
      </div>
    </div>
  );
}

function PokerChip({
  color, inner, size, x, y, rotation, delay, floatY, floatDur, mounted,
}: GeneratedChip & { mounted: boolean }) {
  // Realistic chip: colored base + white edge stripes clipped inside the circle
  const r = size / 2;
  const stripeCount = 8;
  const stripeW = size * 0.16;
  const stripeH = size * 0.09;

  return (
    <div
      className="absolute"
      style={{
        left: "50%",
        top: "50%",
        width: size,
        height: size,
        marginLeft: -r,
        marginTop: -r,
        "--tx": `${x}px`,
        "--ty": `${y}px`,
        "--rot": `${rotation}deg`,
        "--float-y": `${floatY}px`,
        filter: "drop-shadow(3px 6px 14px rgba(0,0,0,0.4)) drop-shadow(0 2px 4px rgba(0,0,0,0.25))",
        animation: mounted
          ? `chip-burst 0.45s cubic-bezier(0.34,1.56,0.64,1) ${delay}s both, float-y ${floatDur}s ease-in-out ${delay + 0.45}s infinite`
          : "none",
        opacity: mounted ? undefined : 0,
      } as React.CSSProperties}
    >
      {/* Outer base — everything clipped to circle */}
      <div className="absolute inset-0 rounded-full" style={{ overflow: "hidden" }}>
        {/* Background fill */}
        <div className="absolute inset-0" style={{ backgroundColor: color }} />
        {/* White edge stripes */}
        {Array.from({ length: stripeCount }).map((_, i) => {
          const a = (i / stripeCount) * 360;
          return (
            <div
              key={i}
              className="absolute"
              style={{
                width: stripeW,
                height: stripeH,
                left: r - stripeW / 2,
                top: -stripeH * 0.1,
                transformOrigin: `${stripeW / 2}px ${r + stripeH * 0.1}px`,
                transform: `rotate(${a}deg)`,
                backgroundColor: "rgba(255,255,255,0.88)",
                borderRadius: 2,
              }}
            />
          );
        })}
      </div>
      {/* Inner raised circle */}
      <div
        className="absolute rounded-full"
        style={{
          inset: size * 0.18,
          background: `radial-gradient(circle at 38% 32%, ${color}, ${inner})`,
          boxShadow: `inset 0 2px 4px rgba(0,0,0,0.25), 0 1px 2px rgba(0,0,0,0.15)`,
          border: "1.5px solid rgba(255,255,255,0.15)",
        }}
      />
      {/* Gloss highlight */}
      <div
        className="absolute inset-0 rounded-full"
        style={{
          background: "linear-gradient(155deg, rgba(255,255,255,0.3) 0%, transparent 40%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
}

// ── Main component ──

export function TrainScreen({ sessionCount, onResult }: Props) {
  const [hand, setHand] = useState(() => generateHand());
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [exiting, setExiting] = useState<"left" | "right" | null>(null);
  const [showFoldFx, setShowFoldFx] = useState(false);
  const [showBetFx, setShowBetFx] = useState(false);
  const startX = useRef(0);
  const dragXRef = useRef(0);

  useEffect(injectStyles, []);

  // Generate FX elements once per hand, with intensity based on card sum
  const bIntensity = betIntensity(hand.card1.rank, hand.card2.rank);
  const fIntensity = foldIntensity(hand.card1.rank, hand.card2.rank);
  const chips = useMemo(() => generateChips(bIntensity), [hand]); // eslint-disable-line react-hooks/exhaustive-deps
  const mucks = useMemo(() => generateMucks(fIntensity), [hand]); // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger FX when crossing threshold
  useEffect(() => {
    if (dragX < -20 && !showFoldFx) setShowFoldFx(true);
    if (dragX > 20 && !showBetFx) setShowBetFx(true);
    if (dragX > -10 && showFoldFx && !exiting) setShowFoldFx(false);
    if (dragX < 10 && showBetFx && !exiting) setShowBetFx(false);
  }, [dragX, showFoldFx, showBetFx, exiting]);

  const nextHand = useCallback(() => {
    setHand(generateHand());
    setDragX(0);
    dragXRef.current = 0;
    setExiting(null);
    setShowFoldFx(false);
    setShowBetFx(false);
  }, []);

  const handleAnswer = useCallback(
    (answer: "strong" | "weak") => {
      const correct = isStrongHand(hand.handName, hand.position) ? "strong" : "weak";
      const result: HandResult = {
        id: crypto.randomUUID(),
        hand: hand.handName,
        card1: hand.card1,
        card2: hand.card2,
        position: hand.position,
        suited: hand.suited,
        userAnswer: answer,
        correctAnswer: correct,
        isCorrect: answer === correct,
        timestamp: Date.now(),
      };
      onResult(result);
      if (answer === "weak") setShowFoldFx(true);
      else setShowBetFx(true);
      setExiting(answer === "weak" ? "left" : "right");
      setTimeout(nextHand, 500);
    },
    [hand, onResult, nextHand]
  );

  // ── Touch / Mouse handlers via ref (passive: false for preventDefault) ──
  // Velocity-based flick detection: small fast swipe triggers answer
  const swipeRef = useRef<HTMLDivElement>(null);
  const handleAnswerRef = useRef(handleAnswer);
  handleAnswerRef.current = handleAnswer;

  useEffect(() => {
    const el = swipeRef.current;
    if (!el) return;

    let dragging = false;
    let sx = 0;
    let lastX = 0;
    let lastTime = 0;
    let velocity = 0;

    function resolve(dx: number, vel: number) {
      dragging = false;
      setIsDragging(false);
      // Trigger if: distance > 30px OR velocity > 0.3 px/ms (fast flick)
      if (Math.abs(dx) > 30 || Math.abs(vel) > 0.3) {
        const dir = (Math.abs(dx) > 10 ? dx : vel) > 0 ? "strong" : "weak";
        handleAnswerRef.current(dir as "strong" | "weak");
      } else {
        setDragX(0);
        dragXRef.current = 0;
      }
    }

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      sx = e.touches[0].clientX;
      lastX = sx;
      lastTime = Date.now();
      velocity = 0;
      dragging = true;
      dragXRef.current = 0;
      setDragX(0);
      setIsDragging(true);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!dragging) return;
      e.preventDefault();
      const now = Date.now();
      const x = e.touches[0].clientX;
      const dt = now - lastTime;
      if (dt > 0) velocity = (x - lastX) / dt; // px/ms
      lastX = x;
      lastTime = now;
      const dx = x - sx;
      dragXRef.current = dx;
      setDragX(dx);
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!dragging) return;
      e.preventDefault();
      resolve(dragXRef.current, velocity);
    };

    const onMouseDown = (e: MouseEvent) => {
      sx = e.clientX;
      lastX = sx;
      lastTime = Date.now();
      velocity = 0;
      dragging = true;
      dragXRef.current = 0;
      setDragX(0);
      setIsDragging(true);
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!dragging) return;
      const now = Date.now();
      const dt = now - lastTime;
      if (dt > 0) velocity = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;
      const dx = e.clientX - sx;
      dragXRef.current = dx;
      setDragX(dx);
    };
    const onMouseUp = () => {
      if (!dragging) return;
      resolve(dragXRef.current, velocity);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: false });
    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Derived values ──
  const progress = Math.min(Math.abs(dragX) / 50, 1);
  const rotation = exiting ? (exiting === "left" ? -12 : 12) : dragX * 0.08;
  const cardOpacity = exiting ? 0.5 : 1 - progress * 0.5;
  const overlayOpacity = exiting ? 0.9 : Math.min(Math.abs(dragX) / 60, 0.9);
  const isFolding = dragX < -10 || exiting === "left";
  const isBetting = dragX > 10 || exiting === "right";

  const containerTransform = exiting
    ? `translateX(${exiting === "left" ? "-120%" : "120%"}) rotate(${exiting === "left" ? -12 : 12}deg)`
    : `translateX(${dragX * 0.6}px) rotate(${rotation}deg)`;

  const weakColor = isFolding ? "#000000" : "#D4D4D8";
  const strongColor = isBetting ? "#000000" : "#D4D4D8";
  const fxKey = useMemo(() => Math.random(), [hand]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-1 flex-col px-6 pb-6">
      {/* Header */}
      <div className="flex items-center">
        <h1 className="font-outfit text-[40px] font-[800] leading-[0.95] tracking-[-1px]">Preflop Trainer</h1>
        <div className="flex-1" />
        <div className="flex items-center gap-1.5 rounded-2xl bg-zinc-100 px-3 py-1.5">
          <span className="text-zinc-500 text-[14px]">#</span>
          <span className="text-zinc-500 text-[13px] font-medium">{sessionCount}</span>
        </div>
      </div>

      {/* Card Area */}
      <div className="flex flex-1 flex-col items-center justify-center gap-5">
        {/* Swipe Hints */}
        <div className="flex w-full justify-between">
          <div className="flex items-center gap-1.5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={weakColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transition: "stroke 0.15s" }}>
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span className="font-outfit text-[13px] font-bold tracking-[2px]" style={{ color: weakColor, transition: "color 0.15s" }}>WEAK</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-outfit text-[13px] font-bold tracking-[2px]" style={{ color: strongColor, transition: "color 0.15s" }}>STRONG</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={strongColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transition: "stroke 0.15s" }}>
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
        </div>

        {/* Card Display Area */}
        <div
          ref={swipeRef}
          className="relative w-full"
          style={{ height: 280, touchAction: "none" }}
        >
          {/* Muck Cards — FOLD */}
          {showFoldFx && mucks.map((m, i) => (
            <MuckCard key={`m-${fxKey}-${i}`} {...m} mounted={showFoldFx} />
          ))}

          {/* Poker Chips — BET */}
          {showBetFx && chips.map((c, i) => (
            <PokerChip key={`c-${fxKey}-${i}`} {...c} mounted={showBetFx} />
          ))}

          {/* Cards container */}
          <div
            className="absolute inset-0 flex items-center justify-center gap-4"
            style={{
              transform: containerTransform,
              transition: exiting ? "transform 0.4s ease-out" : isDragging ? "none" : "transform 0.3s ease-out",
              cursor: "grab",
            }}
          >
            {/* FOLD overlay */}
            {isFolding && (
              <div
                className="absolute z-10 flex items-center justify-center rounded-2xl bg-black"
                style={{ width: 200, height: 70, opacity: overlayOpacity, transform: `rotate(${rotation}deg)`, transition: exiting ? "opacity 0.15s" : "none" }}
              >
                <span className="font-outfit text-[32px] font-[900] tracking-[4px] text-white">FOLD</span>
              </div>
            )}

            {/* BET overlay */}
            {isBetting && (
              <div
                className="absolute z-10 flex items-center justify-center rounded-2xl"
                style={{ width: 200, height: 70, backgroundColor: "#16A34A", opacity: Math.min(overlayOpacity + 0.05, 0.95), transform: `rotate(${rotation}deg)`, transition: exiting ? "opacity 0.15s" : "none" }}
              >
                <span className="font-outfit text-[32px] font-[900] tracking-[4px] text-white">BET</span>
              </div>
            )}

            {/* Card 1 */}
            <div
              className="flex h-[200px] w-[140px] flex-col justify-between rounded-2xl border-2 border-zinc-200 bg-white p-4"
              style={{ opacity: cardOpacity, transition: exiting ? "opacity 0.2s" : isDragging ? "none" : "opacity 0.2s" }}
            >
              <div className="flex flex-col gap-0.5">
                <span className="font-outfit text-[40px] font-[900] leading-[0.9]" style={{ color: SUIT_COLORS[hand.card1.suit] }}>{hand.card1.rank}</span>
                <span className="text-[24px] leading-none" style={{ color: SUIT_COLORS[hand.card1.suit] }}>{SUIT_SYMBOLS[hand.card1.suit]}</span>
              </div>
              <span className="text-center text-[64px] leading-none" style={{ color: SUIT_COLORS[hand.card1.suit] }}>{SUIT_SYMBOLS[hand.card1.suit]}</span>
            </div>

            {/* Card 2 */}
            <div
              className="flex h-[200px] w-[140px] flex-col justify-between rounded-2xl border-2 border-zinc-200 bg-white p-4"
              style={{ opacity: cardOpacity, transition: exiting ? "opacity 0.2s" : isDragging ? "none" : "opacity 0.2s" }}
            >
              <div className="flex flex-col gap-0.5">
                <span className="font-outfit text-[40px] font-[900] leading-[0.9]" style={{ color: SUIT_COLORS[hand.card2.suit] }}>{hand.card2.rank}</span>
                <span className="text-[24px] leading-none" style={{ color: SUIT_COLORS[hand.card2.suit] }}>{SUIT_SYMBOLS[hand.card2.suit]}</span>
              </div>
              <span className="text-center text-[64px] leading-none" style={{ color: SUIT_COLORS[hand.card2.suit] }}>{SUIT_SYMBOLS[hand.card2.suit]}</span>
            </div>
          </div>
        </div>

        {/* Hand Name */}
        <span className="font-outfit text-[24px] font-[800] tracking-[-0.5px]" style={{ opacity: exiting ? 0.4 : 1 - progress * 0.6, transition: "opacity 0.2s" }}>
          {hand.handName}
        </span>

        {/* Position Info */}
        <div className="flex w-full items-center justify-center gap-6">
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] text-zinc-400">Position</span>
            <span className="font-outfit text-[14px] font-semibold">{hand.position}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] text-zinc-400">Players</span>
            <span className="font-outfit text-[14px] font-semibold">6-max</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-[12px] text-zinc-400">Suited</span>
            <span className="font-outfit text-[14px] font-semibold">{hand.suited ? "Yes" : "No"}</span>
          </div>
        </div>

        {/* Swipe hint text */}
        <div className="h-6">
          {isFolding && !exiting && (
            <div className="flex items-center gap-1" style={{ opacity: 0.35 }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" /><path d="m5 12 4-4" /><path d="m5 12 4 4" />
              </svg>
              <span className="text-[12px] font-medium">swipe to fold</span>
            </div>
          )}
          {isBetting && !exiting && (
            <div className="flex items-center gap-1" style={{ opacity: 0.4, color: "#16A34A" }}>
              <span className="text-[12px] font-medium">swipe to bet</span>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" /><path d="m19 12-4-4" /><path d="m19 12-4 4" />
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
