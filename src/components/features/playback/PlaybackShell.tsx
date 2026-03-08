"use client";

import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Block, StoryTheme, StoryCover, MessengerContent } from "@/types/story";
import { PlaybackBlock } from "./PlaybackBlock";
import { Play, Pause, SkipForward, SkipBack, MousePointerClick, Sparkles } from "lucide-react";

interface PlaybackShellProps {
  blocks: Block[];
  theme: StoryTheme;
  cover: StoryCover;
  title: string;
  enablePolaroidZoom?: boolean;
}

type PlaybackMode = "scroll" | "autoplay";

const DEFAULT_DURATION_MS = 3000;
const MESSENGER_MSG_DURATION_MS = 1500;

function getSubStepCount(block: Block): number {
  if (block.type === "messenger") {
    const content = block.content as MessengerContent;
    return (content.messages || []).length;
  }
  return 1;
}

/** 블록의 서브스텝별 표시 시간 (ms) */
function getStepDuration(block: Block, subStep: number, totalSub: number): number {
  if (block.type === "messenger") {
    return MESSENGER_MSG_DURATION_MS;
  }
  return block.durationMs || DEFAULT_DURATION_MS;
}

export function PlaybackShell({
  blocks,
  theme,
  cover,
  title,
  enablePolaroidZoom = false,
}: PlaybackShellProps) {
  const palette = theme.palette;
  const visibleBlocks = blocks.filter((b) => !b.hidden);
  const [zoomedPolaroid, setZoomedPolaroid] = useState<{
    imageUrl: string;
    caption?: string;
  } | null>(null);

  // --- Mode & Autoplay state ---
  const [mode, setMode] = useState<PlaybackMode>("scroll");
  const [isPlaying, setIsPlaying] = useState(false);
  const autoplayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Build a flat step list: cover + each block's sub-steps
  const steps = useMemo(() => {
    const list: { blockIndex: number; subStep: number; totalSub: number }[] = [];
    list.push({ blockIndex: -1, subStep: 0, totalSub: 1 });
    visibleBlocks.forEach((block, i) => {
      const count = getSubStepCount(block);
      for (let s = 0; s < count; s++) {
        list.push({ blockIndex: i, subStep: s, totalSub: count });
      }
    });
    return list;
  }, [visibleBlocks]);

  const totalSteps = steps.length;
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(0);
  const isTransitioning = useRef(false);

  const current = steps[currentStep];

  const slideKey = current.blockIndex === -1
    ? "cover"
    : `block-${current.blockIndex}`;

  const go = useCallback(
    (dir: 1 | -1) => {
      if (isTransitioning.current) return;
      const next = currentStep + dir;
      if (next < 0 || next >= totalSteps) {
        if (dir === 1 && isPlaying) {
          setIsPlaying(false);
        }
        return;
      }

      const nextStep = steps[next];
      const currStep = steps[currentStep];
      const blockChanged = nextStep.blockIndex !== currStep.blockIndex;

      isTransitioning.current = true;
      setDirection(dir);
      setCurrentStep(next);

      const transitionMs = blockChanged ? 550 : 150;
      setTimeout(() => {
        isTransitioning.current = false;
      }, transitionMs);
    },
    [currentStep, totalSteps, steps, isPlaying]
  );

  // go를 ref로 유지 — autoplay 타이머가 항상 최신 go를 호출하도록
  const goRef = useRef(go);
  useEffect(() => { goRef.current = go; }, [go]);

  // --- Autoplay timer ---
  useEffect(() => {
    if (autoplayTimerRef.current) {
      clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }

    if (mode !== "autoplay" || !isPlaying) return;

    const cur = steps[currentStep];
    let displayDuration = DEFAULT_DURATION_MS;

    if (cur.blockIndex === -1) {
      displayDuration = 4000;
    } else {
      const block = visibleBlocks[cur.blockIndex];
      displayDuration = getStepDuration(block, cur.subStep, cur.totalSub);
    }

    // 다음 스텝이 블록 전환인지 확인 → 전환 애니메이션 시간도 포함
    const nextIdx = currentStep + 1;
    const blockWillChange =
      nextIdx < totalSteps &&
      steps[nextIdx].blockIndex !== cur.blockIndex;
    const transitionBuffer = blockWillChange ? 600 : 200;

    autoplayTimerRef.current = setTimeout(() => {
      goRef.current(1);
    }, displayDuration + transitionBuffer);

    return () => {
      if (autoplayTimerRef.current) {
        clearTimeout(autoplayTimerRef.current);
      }
    };
  }, [mode, isPlaying, currentStep, steps, visibleBlocks, totalSteps]);

  // --- Mode switching ---
  const toggleMode = useCallback(() => {
    if (mode === "scroll") {
      setMode("autoplay");
      setIsPlaying(true);
    } else {
      setMode("scroll");
      setIsPlaying(false);
    }
  }, [mode]);

  const togglePlayPause = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  // --- Scroll / keyboard / touch (항상 동작, autoplay 중에도 수동 조작 가능) ---

  // Wheel
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 30) return;
      // 스크롤하면 자동 재생 일시정지
      if (isPlaying) setIsPlaying(false);
      go(e.deltaY > 0 ? 1 : -1);
    };
    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [go, isPlaying]);

  // Keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoomedPolaroid && e.key === "Escape") {
        e.preventDefault();
        setZoomedPolaroid(null);
        return;
      }
      // Space toggles play/pause in autoplay mode
      if (e.key === " ") {
        e.preventDefault();
        if (mode === "autoplay") {
          togglePlayPause();
        } else {
          go(1);
        }
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") {
        e.preventDefault();
        if (isPlaying) setIsPlaying(false);
        go(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
        e.preventDefault();
        if (isPlaying) setIsPlaying(false);
        go(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, zoomedPolaroid, mode, togglePlayPause, isPlaying]);

  // Touch swipe
  const touchStart = useRef(0);
  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      touchStart.current = e.touches[0].clientY;
    };
    const onTouchEnd = (e: TouchEvent) => {
      const diff = touchStart.current - e.changedTouches[0].clientY;
      if (Math.abs(diff) < 50) return;
      if (isPlaying) setIsPlaying(false);
      go(diff > 0 ? 1 : -1);
    };
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [go, isPlaying]);

  const slideVariants = {
    enter: (dir: number) => ({
      opacity: 0,
      y: dir > 0 ? 80 : -80,
    }),
    center: {
      opacity: 1,
      y: 0,
    },
    exit: (dir: number) => ({
      opacity: 0,
      y: dir > 0 ? -80 : 80,
    }),
  };

  // Progress dots: one per block
  const blockCount = 1 + visibleBlocks.length;
  const activeBlockDot = current.blockIndex + 1;

  const blockToStep = useMemo(() => {
    const map: number[] = [0];
    let stepIdx = 1;
    visibleBlocks.forEach((block) => {
      map.push(stepIdx);
      stepIdx += getSubStepCount(block);
    });
    return map;
  }, [visibleBlocks]);

  const blockToLastStep = useMemo(() => {
    const map: number[] = [0];
    let stepIdx = 1;
    visibleBlocks.forEach((block) => {
      const count = getSubStepCount(block);
      map.push(stepIdx + count - 1);
      stepIdx += count;
    });
    return map;
  }, [visibleBlocks]);

  const jumpTo = useCallback(
    (dotIndex: number) => {
      if (isTransitioning.current) return;
      const targetStep = dotIndex === activeBlockDot
        ? blockToLastStep[dotIndex]
        : blockToStep[dotIndex];
      if (targetStep === currentStep) return;
      isTransitioning.current = true;
      setDirection(targetStep > currentStep ? 1 : -1);
      setCurrentStep(targetStep);
      setTimeout(() => {
        isTransitioning.current = false;
      }, 550);
    },
    [currentStep, activeBlockDot, blockToStep, blockToLastStep]
  );

  // 자동 재생 진행률 (프로그레스 바용)
  const progressPercent = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;

  return (
    <div
      className="h-screen w-screen overflow-hidden relative"
      style={{
        backgroundColor: palette?.background || "#FAFAFA",
        color: palette?.text || "#1A1A1A",
        fontFamily:
          theme.typography?.bodyFont ||
          "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
      }}
    >
      <AnimatePresence custom={direction} mode="wait">
        <motion.div
          key={slideKey}
          custom={direction}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="absolute inset-0 flex items-center justify-center px-6"
        >
          {current.blockIndex === -1 ? (
            <CoverSlide
              cover={cover}
              title={title}
              theme={theme}
              palette={palette}
              mode={mode}
            />
          ) : (
            <div
              className="max-w-2xl w-full rounded-2xl p-4 md:p-6"
              style={{
                backgroundColor: palette?.surface || "transparent",
              }}
            >
              <PlaybackBlock
                block={visibleBlocks[current.blockIndex]}
                index={current.blockIndex}
                theme={theme}
                visibleCount={current.subStep + 1}
                onOpenPolaroid={
                  enablePolaroidZoom
                    ? (payload) => setZoomedPolaroid(payload)
                    : undefined
                }
              />
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Polaroid zoom modal */}
      <AnimatePresence>
        {zoomedPolaroid && (
          <motion.div
            className="fixed inset-0 z-40 bg-black/85 flex items-center justify-center px-4 py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedPolaroid(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={zoomedPolaroid.imageUrl}
                alt={zoomedPolaroid.caption || "Polaroid"}
                className="w-full max-h-[80vh] object-contain rounded-xl shadow-2xl"
              />
              {zoomedPolaroid.caption && (
                <p className="mt-3 text-center text-sm text-white/80">
                  {zoomedPolaroid.caption}
                </p>
              )}
              <p className="mt-2 text-center text-xs text-white/60">
                화면을 탭하거나 ESC를 눌러 닫기
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Control bar --- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3"
      >
        {/* Progress bar (autoplay mode) */}
        {mode === "autoplay" && (
          <div className="w-48 h-1 rounded-full overflow-hidden" style={{ backgroundColor: `${palette?.text || "#1A1A1A"}15` }}>
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: palette?.accent || "#E85D75" }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        )}

        {/* Controls */}
        <div
          className="flex items-center gap-1 rounded-full px-2 py-1.5 backdrop-blur-md"
          style={{ backgroundColor: `${palette?.text || "#1A1A1A"}10` }}
        >
          {/* Mode toggle */}
          <button
            onClick={toggleMode}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
            style={{
              backgroundColor: mode === "autoplay" ? (palette?.accent || "#E85D75") : "transparent",
              color: mode === "autoplay" ? "#fff" : (palette?.text || "#1A1A1A"),
              opacity: mode === "autoplay" ? 1 : 0.5,
            }}
            title={mode === "scroll" ? "자동 재생으로 전환" : "스크롤 모드로 전환"}
          >
            {mode === "scroll" ? (
              <>
                <MousePointerClick className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">스크롤</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">자동</span>
              </>
            )}
          </button>

          {/* Separator */}
          <div className="w-px h-5 mx-1" style={{ backgroundColor: `${palette?.text || "#1A1A1A"}15` }} />

          {/* Prev */}
          <button
            onClick={() => { if (isPlaying) setIsPlaying(false); go(-1); }}
            disabled={currentStep === 0}
            className="p-1.5 rounded-full transition-opacity disabled:opacity-20"
            style={{ color: palette?.text || "#1A1A1A", opacity: 0.6 }}
          >
            <SkipBack className="h-4 w-4" />
          </button>

          {/* Play/Pause (autoplay mode only) */}
          {mode === "autoplay" && (
            <button
              onClick={togglePlayPause}
              className="p-2 rounded-full transition-colors"
              style={{
                backgroundColor: palette?.accent || "#E85D75",
                color: "#fff",
              }}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </button>
          )}

          {/* Next */}
          <button
            onClick={() => { if (isPlaying) setIsPlaying(false); go(1); }}
            disabled={currentStep === totalSteps - 1}
            className="p-1.5 rounded-full transition-opacity disabled:opacity-20"
            style={{ color: palette?.text || "#1A1A1A", opacity: 0.6 }}
          >
            <SkipForward className="h-4 w-4" />
          </button>

          {/* Separator */}
          <div className="w-px h-5 mx-1" style={{ backgroundColor: `${palette?.text || "#1A1A1A"}15` }} />

          {/* Block dots (compact) */}
          <div className="flex gap-1 items-center">
            {Array.from({ length: blockCount }).map((_, i) => (
              <button
                key={i}
                onClick={() => jumpTo(i)}
                className="transition-all duration-300 rounded-full hover:scale-125 cursor-pointer"
                style={{
                  width: i === activeBlockDot ? 16 : 6,
                  height: 6,
                  backgroundColor:
                    i === activeBlockDot
                      ? palette?.accent || "#E85D75"
                      : `${palette?.text || "#1A1A1A"}22`,
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>

      {/* Slide counter */}
      <div
        className="absolute top-6 right-6 text-sm opacity-40 z-20"
        style={{ color: palette?.text }}
      >
        {activeBlockDot + 1} / {blockCount}
      </div>
    </div>
  );
}

function CoverSlide({
  cover,
  title,
  theme,
  palette,
  mode,
}: {
  cover: StoryCover;
  title: string;
  theme: StoryTheme;
  palette: StoryTheme["palette"];
  mode: PlaybackMode;
}) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center px-6"
      style={{
        backgroundColor: palette?.cover || palette?.background || undefined,
        backgroundImage: cover.imageUrl
          ? `url(${cover.imageUrl})`
          : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {cover.imageUrl && <div className="absolute inset-0 bg-black/30" />}
      <div className="relative z-10 text-center space-y-4">
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="text-4xl md:text-6xl font-bold"
          style={{
            fontFamily:
              theme.typography?.titleFont ||
              "Pretendard, var(--font-noto-sans-kr), 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
            color: cover.imageUrl ? "white" : palette?.text,
          }}
        >
          {cover.headline || title}
        </motion.h1>
        {cover.subheadline && (
          <motion.p
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="text-lg md:text-xl opacity-70"
            style={{ color: cover.imageUrl ? "white" : palette?.text }}
          >
            {cover.subheadline}
          </motion.p>
        )}
      </div>

      {/* Scroll hint — only in scroll mode */}
      {mode === "scroll" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.5 }}
          className="absolute bottom-24"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="w-6 h-10 border-2 rounded-full flex items-start justify-center p-1"
            style={{
              borderColor: cover.imageUrl
                ? "rgba(255,255,255,0.5)"
                : `${palette?.text}33`,
            }}
          >
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-1.5 h-1.5 rounded-full"
              style={{
                backgroundColor: cover.imageUrl
                  ? "rgba(255,255,255,0.7)"
                  : palette?.text,
              }}
            />
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
