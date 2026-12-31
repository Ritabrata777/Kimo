import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Lock,
  Unlock,
  Volume2,
  VolumeX,
  RotateCw,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  CornerUpLeft,
} from 'lucide-react';
import { SIMULATOR_TRACKS } from '../data/kimoData';

type ScreenMode = 'player' | 'browse' | 'power' | 'audio';

interface ControlsState {
  stableKeys: number;
  ab: number;
  edges: number;
  gainHalfDb: number;
  locked: boolean;
}

const GRAY_SEQ = [0, 1, 3, 2];

function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function InteractiveSimulator() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [trackIdx, setTrackIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(78);
  const [screenMode, setScreenMode] = useState<ScreenMode>('player');
  const [menuCursor, setMenuCursor] = useState(0);
  const [audioMuted, setAudioMuted] = useState(false);
  const [ceilingOpen, setCeilingOpen] = useState(false);
  const [loadOhms, setLoadOhms] = useState<16 | 32>(16);
  const [wheelNotice, setWheelNotice] = useState<string | null>(null);
  const [ringFill, setRingFill] = useState(86);

  const [ctrl, setCtrl] = useState<ControlsState>({
    stableKeys: 0,
    ab: 0,
    edges: 0,
    gainHalfDb: -76,
    locked: true,
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const noteStepRef = useRef(0);

  const track = SIMULATOR_TRACKS[trackIdx];
  const dbValue = ctrl.gainHalfDb / 2;
  const volStepDisplay = Math.max(0, Math.round((ctrl.gainHalfDb + 200) / 5));

  const syncAudioGain = useCallback((halfDb: number, muted: boolean) => {
    const ctx = audioCtxRef.current;
    const gainNode = masterGainRef.current;
    if (!ctx || !gainNode) return;
    if (muted || halfDb <= -198) {
      gainNode.gain.setTargetAtTime(0.0, ctx.currentTime, 0.03);
      return;
    }
    const norm = Math.min(1, Math.max(0, (halfDb + 160) / 160));
    const amp = Math.pow(norm, 2.2) * 0.16;
    gainNode.gain.setTargetAtTime(amp, ctx.currentTime, 0.04);
  }, []);

  const ensureAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      const ctx = new AudioCtor();
      const master = ctx.createGain();
      master.gain.value = 0;
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    syncAudioGain(ctrl.gainHalfDb, audioMuted);
  }, [audioMuted, ctrl.gainHalfDb, syncAudioGain]);

  useEffect(() => {
    syncAudioGain(ctrl.gainHalfDb, audioMuted);
  }, [ctrl.gainHalfDb, audioMuted, syncAudioGain]);

  useEffect(() => {
    if (!playing) return;

    const timer = window.setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= track.durationSec) {
          setTrackIdx((t) => (t + 1) % SIMULATOR_TRACKS.length);
          return 0;
        }
        return prev + 1;
      });
      setRingFill((prev) => {
        const delta = Math.round((Math.random() - 0.45) * 6);
        return Math.min(96, Math.max(76, prev + delta));
      });
    }, 1000);

    const synthTimer = window.setInterval(() => {
      const ctx = audioCtxRef.current;
      const master = masterGainRef.current;
      if (!ctx || !master || ctx.state !== 'running' || audioMuted) return;

      const step = noteStepRef.current % track.scaleIntervals.length;
      noteStepRef.current += 1;
      const semitone = track.scaleIntervals[step];
      const freq = track.baseFreq * Math.pow(2, semitone / 12);

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 0.5, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.45, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.39);

      osc.connect(env);
      sub.connect(env);
      env.connect(master);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 0.41);
      sub.stop(now + 0.41);
    }, 420);

    return () => {
      window.clearInterval(timer);
      window.clearInterval(synthTimer);
    };
  }, [playing, track, audioMuted]);

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const showNotice = useCallback((msg: string) => setWheelNotice(msg), []);

  useEffect(() => {
    if (!wheelNotice) return;
    const t = window.setTimeout(() => setWheelNotice(null), 1600);
    return () => window.clearTimeout(t);
  }, [wheelNotice]);

  const handlePrev = useCallback(() => {
    setCtrl((c) => ({ ...c, stableKeys: 1 }));
    window.setTimeout(() => setCtrl((c) => ({ ...c, stableKeys: 0 })), 140);
    if (screenMode === 'browse') {
      setMenuCursor((i) => (i - 1 + SIMULATOR_TRACKS.length) % SIMULATOR_TRACKS.length);
      return;
    }
    setTrackIdx((i) => (i - 1 + SIMULATOR_TRACKS.length) % SIMULATOR_TRACKS.length);
    setElapsedSec(0);
  }, [screenMode]);

  const handleNext = useCallback(() => {
    setCtrl((c) => ({ ...c, stableKeys: 4 }));
    window.setTimeout(() => setCtrl((c) => ({ ...c, stableKeys: 0 })), 140);
    if (screenMode === 'browse') {
      setMenuCursor((i) => (i + 1) % SIMULATOR_TRACKS.length);
      return;
    }
    setTrackIdx((i) => (i + 1) % SIMULATOR_TRACKS.length);
    setElapsedSec(0);
  }, [screenMode]);

  const handlePlaySelect = useCallback(() => {
    ensureAudio();
    setCtrl((c) => ({ ...c, stableKeys: 2 }));
    window.setTimeout(() => setCtrl((c) => ({ ...c, stableKeys: 0 })), 140);
    if (screenMode === 'browse') {
      setTrackIdx(menuCursor);
      setElapsedSec(0);
      setPlaying(true);
      setScreenMode('player');
      return;
    }
    setPlaying((p) => !p);
  }, [ensureAudio, menuCursor, screenMode]);

  const handleBackHome = useCallback(() => {
    setCtrl((c) => ({ ...c, stableKeys: 8 }));
    window.setTimeout(() => setCtrl((c) => ({ ...c, stableKeys: 0 })), 140);
    setScreenMode((mode) => {
      if (mode === 'player') return 'browse';
      if (mode === 'browse') return 'power';
      if (mode === 'power') return 'audio';
      return 'player';
    });
  }, []);

  const toggleLock = useCallback(() => {
    setCtrl((c) => {
      const nextLocked = !c.locked;
      showNotice(nextLocked ? 'WHEEL LOCKED' : 'WHEEL UNLOCKED');
      return { ...c, locked: nextLocked, edges: 0 };
    });
  }, [showNotice]);

  const stepWheel = useCallback(
    (dir: 1 | -1) => {
      setCtrl((c) => {
        const curIdx = GRAY_SEQ.indexOf(c.ab);
        const nextAb = GRAY_SEQ[(curIdx + dir + 4) % 4];
        if (c.locked) {
          showNotice('WHEEL LOCKED — UNLOCK FIRST');
          return { ...c, ab: nextAb, edges: 0 };
        }
        const maxHalfDb = ceilingOpen ? 0 : -60;
        const candidate = c.gainHalfDb + dir;
        if (candidate > maxHalfDb || candidate < -200) {
          showNotice(candidate > maxHalfDb ? `CEILING ${maxHalfDb / 2} dB` : 'FLOOR -100 dB');
          return { ...c, ab: nextAb, edges: 0 };
        }
        return { ...c, ab: nextAb, edges: dir * 4, gainHalfDb: candidate };
      });
    },
    [ceilingOpen, showNotice]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#040505';
    ctx.fillRect(0, 0, 256, 128);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
    for (let y = 0; y < 128; y += 2) {
      ctx.fillRect(0, y, 256, 1);
    }

    ctx.fillStyle = '#f4f7f6';
    ctx.strokeStyle = '#f4f7f6';

    if (playing) {
      ctx.beginPath();
      ctx.moveTo(8, 6);
      ctx.lineTo(8, 20);
      ctx.lineTo(20, 13);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(8, 7, 4, 12);
      ctx.fillRect(15, 7, 4, 12);
    }

    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(playing ? 'PLAY' : 'PAUSE', 28, 18);

    const volLabel = ctrl.locked ? `LOCK ${dbValue.toFixed(1)}` : `VOL ${volStepDisplay}`;
    ctx.fillText(volLabel, 94, 18);
    ctx.fillText('82%', 192, 18);

    ctx.lineWidth = 2;
    ctx.strokeRect(228, 8, 18, 10);
    ctx.fillRect(246, 11, 2, 4);
    ctx.fillRect(230, 10, 12, 6);

    if (wheelNotice) {
      ctx.fillStyle = '#f4f7f6';
      ctx.fillRect(8, 30, 240, 24);
      ctx.fillStyle = '#040505';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(wheelNotice, 16, 46);
      ctx.fillStyle = '#f4f7f6';
    } else if (screenMode === 'player') {
      ctx.font = '700 22px "Space Grotesk", sans-serif';
      ctx.fillText(track.title, 8, 47);

      ctx.font = '400 13px "Inter", sans-serif';
      ctx.fillStyle = '#b4b2aa';
      ctx.fillText(`${track.artist} / ${track.album}`, 8, 66);
      ctx.fillStyle = '#f4f7f6';
    } else if (screenMode === 'browse') {
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText('SD:/MUSIC  (PLAY TO SELECT)', 8, 36);
      SIMULATOR_TRACKS.slice(0, 3).forEach((t, idx) => {
        const y = 54 + idx * 16;
        const selected = idx === menuCursor;
        if (selected) {
          ctx.fillRect(8, y - 11, 240, 14);
          ctx.fillStyle = '#040505';
        }
        ctx.font = '500 12px "JetBrains Mono", monospace';
        ctx.fillText(`${selected ? '>' : ' '} ${t.title} (${t.format})`, 12, y);
        ctx.fillStyle = '#f4f7f6';
      });
    } else if (screenMode === 'power') {
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('POWER & CHARGER (BQ24074)', 8, 38);
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillText('VBAT: 3.94 V   ADC1: 1.31 V', 8, 56);
      ctx.fillText('SYS: 4.20 V   3V3: TPS63001', 8, 72);
    } else {
      ctx.font = '600 12px "JetBrains Mono", monospace';
      ctx.fillText('TAD5212 @ 0x50 · AC-COUPLED', 8, 38);
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillText(`LOAD ${loadOhms}R  fc=${loadOhms === 16 ? '9.95' : '4.97'}Hz`, 8, 56);
      ctx.fillText(`GAIN: ${dbValue.toFixed(1)} dB  I2S: 64 BCLK`, 8, 72);
    }

    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, 80);
    ctx.lineTo(248, 80);
    ctx.stroke();

    const pct = Math.min(1, elapsedSec / track.durationSec);
    ctx.fillRect(8, 77, Math.max(4, Math.round(240 * pct)), 6);

    ctx.font = '400 13px "JetBrains Mono", monospace';
    ctx.fillText(formatTime(elapsedSec), 8, 100);
    ctx.fillText(formatTime(track.durationSec), 206, 100);

    ctx.font = '500 13px "JetBrains Mono", monospace';
    ctx.fillText(`${track.format}    ${track.sampleRateLabel}    ${track.bitDepth} bit`, 8, 121);
  }, [
    ctrl.locked,
    dbValue,
    elapsedSec,
    loadOhms,
    menuCursor,
    playing,
    screenMode,
    track,
    volStepDisplay,
    wheelNotice,
  ]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handlePlaySelect();
    } else if (e.key === 'Escape' || e.key === 'Backspace') {
      e.preventDefault();
      handleBackHome();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      stepWheel(1);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      stepWheel(-1);
    } else if (e.key.toLowerCase() === 'l') {
      e.preventDefault();
      toggleLock();
    }
  };

  return (
    <section
      id="simulator"
      className="relative bg-[#0b0b0c] text-[#ecebe6] border-t border-[#ecebe6]/10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-16">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-[#ecebe6]/10 pb-5">
          <div>
            <p className="font-mono text-[13px] text-[#d4ab5c]">
              kimo@rev-b1:~# ./controls --simulate
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-medium tracking-[-0.025em] sm:text-4xl lg:text-[42px]">
              Press the buttons
            </h2>
          </div>
          <p className="max-w-md text-[15px] text-[#b4b2aa]">
            Simulates <code className="text-[#d4ab5c]">controls.h</code> debounce, Gray-code lock
            logic, and the 128 × 64 <code className="text-[#d4ab5c]">OLED.svg</code> layout with live
            Web Audio synthesis.
          </p>
        </div>

        <div
          tabIndex={0}
          onKeyDown={onKeyDown}
          aria-label="Interactive KIMO B1 hardware simulator"
          className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 focus:outline-none"
        >
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative flex items-center">
              <div className="relative w-[300px] sm:w-[336px] rounded-2xl border border-[#2d5846] bg-[#163327] p-5 shadow-[0_32px_64px_rgba(0,0,0,0.75)]">
                {[
                  'top-3 left-3',
                  'top-3 right-3',
                  'bottom-3 left-3',
                  'bottom-3 right-3',
                ].map((pos) => (
                  <span
                    key={pos}
                    aria-hidden="true"
                    className={`absolute ${pos} h-3.5 w-3.5 rounded-full border-2 border-[#d4ab5c] bg-[#0b0b0c]`}
                  />
                ))}

                <div className="mx-auto -mt-5 mb-4 h-7 w-[58%] rounded-b-lg border-b border-x border-[#2d5846] bg-[#0b0b0c] flex items-center justify-center">
                  <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#8d8b84]">
                    ANTENNA CLEARANCE
                  </span>
                </div>

                <div className="mx-auto rounded-lg border border-[#2d3033] bg-[#040505] p-2.5">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[8px] text-[#8d8b84]">
                    <span>0.96&quot; SSD1306</span>
                    <span>J8 · I²C 400 kHz</span>
                  </div>
                  <canvas
                    ref={canvasRef}
                    width={256}
                    height={128}
                    className="w-full rounded-sm border border-[#ecebe6]/10 bg-black"
                  />
                </div>

                <div className="my-5 text-center font-mono text-xs font-medium tracking-[0.35em] text-[#ecebe6]/85">
                  KIMO
                </div>

                <div className="grid grid-cols-3 gap-3 px-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    data-cursor="PREV"
                    aria-label="SW1 Previous"
                    className="flex flex-col items-center gap-1.5 rounded-lg border border-[#ecebe6]/15 bg-[#0f241c] py-3 transition-colors active:scale-95 hover:border-[#d4ab5c] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4 text-[#ecebe6]" />
                    <span className="font-mono text-[10px] tracking-wider text-[#b4b2aa]">
                      PREV
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handlePlaySelect}
                    data-cursor={playing ? 'PAUSE' : 'PLAY'}
                    aria-label="SW2 Play or Select"
                    className={`flex flex-col items-center gap-1.5 rounded-lg border py-3 transition-colors active:scale-95 cursor-pointer ${
                      playing
                        ? 'border-[#d4ab5c] bg-[#d4ab5c] text-[#0b0b0c] hover:bg-[#e1bc74]'
                        : 'border-[#d4ab5c]/60 bg-[#0f241c] text-[#d4ab5c] hover:border-[#d4ab5c] hover:bg-[#163428]'
                    }`}
                  >
                    {playing ? (
                      <Pause className="h-4 w-4 text-[#0b0b0c]" />
                    ) : (
                      <Play className="h-4 w-4 text-[#d4ab5c] fill-current" />
                    )}
                    <span
                      className={`font-mono text-[10px] font-semibold tracking-wider ${
                        playing ? 'text-[#0b0b0c]' : 'text-[#d4ab5c]'
                      }`}
                    >
                      {screenMode === 'browse' ? 'SELECT' : playing ? 'PAUSE' : 'PLAY'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    data-cursor="NEXT"
                    aria-label="SW3 Next"
                    className="flex flex-col items-center gap-1.5 rounded-lg border border-[#ecebe6]/15 bg-[#0f241c] py-3 transition-colors active:scale-95 hover:border-[#d4ab5c] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4 text-[#ecebe6]" />
                    <span className="font-mono text-[10px] tracking-wider text-[#b4b2aa]">
                      NEXT
                    </span>
                  </button>
                </div>

                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={handleBackHome}
                    data-cursor="VIEW"
                    aria-label="SW4 Back or Cycle OLED Screen"
                    className="flex w-28 flex-col items-center gap-1 rounded-lg border border-[#ecebe6]/15 bg-[#0f241c] py-2.5 transition-colors active:scale-95 hover:border-[#d4ab5c] cursor-pointer"
                  >
                    <CornerUpLeft className="h-3.5 w-3.5 text-[#ecebe6]" />
                    <span className="font-mono text-[10px] tracking-wider text-[#b4b2aa]">
                      BACK / VIEW
                    </span>
                  </button>
                </div>

                <div className="mt-5 flex items-center justify-between font-mono text-[9px] text-[#b4b2aa]/70">
                  <span>PANEL / B1</span>
                  <span>3.5 mm TRS · SD · USB-C</span>
                </div>
              </div>

              <div className="ml-2 flex flex-col items-center gap-2 rounded-r-xl border border-l-0 border-[#ecebe6]/15 bg-[#131315] px-2 py-4">
                <span className="font-mono text-[9px] uppercase tracking-widest text-[#d4ab5c] [writing-mode:vertical-rl]">
                  PEC09 VOL
                </span>
                <button
                  type="button"
                  onClick={() => stepWheel(1)}
                  aria-label="Volume up 0.5 dB"
                  className="flex h-9 w-9 items-center justify-center rounded border border-[#ecebe6]/15 bg-[#0b0b0c] text-[#ecebe6] hover:border-[#d4ab5c] active:scale-95 cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={toggleLock}
                  aria-label={ctrl.locked ? 'Unlock volume wheel' : 'Lock volume wheel'}
                  className={`flex h-9 w-9 items-center justify-center rounded border transition-colors cursor-pointer ${
                    ctrl.locked
                      ? 'border-[#d4ab5c] bg-[#d4ab5c]/15 text-[#d4ab5c]'
                      : 'border-[#ecebe6]/35 bg-[#ecebe6]/10 text-[#ecebe6]'
                  }`}
                >
                  {ctrl.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => stepWheel(-1)}
                  aria-label="Volume down 0.5 dB"
                  className="flex h-9 w-9 items-center justify-center rounded border border-[#ecebe6]/15 bg-[#0b0b0c] text-[#ecebe6] hover:border-[#d4ab5c] active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ecebe6]/10 pb-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={toggleLock}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                    ctrl.locked
                      ? 'border-[#d4ab5c]/60 bg-[#d4ab5c]/12 text-[#d4ab5c]'
                      : 'border-[#ecebe6]/25 bg-[#131315] text-[#ecebe6]'
                  }`}
                >
                  {ctrl.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  {ctrl.locked ? 'Wheel Locked (Unlock)' : 'Wheel Unlocked'}
                </button>

                <button
                  type="button"
                  onClick={() => setAudioMuted((m) => !m)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#ecebe6]/15 bg-[#131315] px-3 py-1.5 font-mono text-xs text-[#ecebe6] hover:border-[#d4ab5c] cursor-pointer"
                >
                  {audioMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-[#d4ab5c]" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5 text-[#ecebe6]" />
                  )}
                  {audioMuted ? 'Synth Muted' : 'Synth Audio On'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setCeilingOpen((v) => !v);
                  showNotice(!ceilingOpen ? 'LAB CEILING 0 dB' : 'CAP -30 dB RESTORED');
                }}
                className="font-mono text-[11px] text-[#8d8b84] underline decoration-[#d4ab5c]/50 underline-offset-4 hover:text-[#ecebe6] cursor-pointer"
              >
                {ceilingOpen ? 'Restore −30 dB commissioning cap' : 'Override −30 dB cap (0 dB)'}
              </button>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between font-mono text-xs">
                <span className="text-[#d4ab5c]">KimoControls (docs/controls.h)</span>
                <span className="text-[#8d8b84]">1 kHz poll</span>
              </div>
              <dl className="grid grid-cols-2 gap-6 border-t border-[#ecebe6]/10 pt-4 sm:grid-cols-4 font-mono">
                <div>
                  <dt className="text-[11px] text-[#8d8b84]">gain_half_db</dt>
                  <dd className="mt-1 text-xl font-medium text-[#d4ab5c]">{ctrl.gainHalfDb}</dd>
                  <dd className="text-[11px] text-[#8d8b84]">{dbValue.toFixed(1)} dB</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#8d8b84]">locked</dt>
                  <dd className="mt-1 text-xl font-medium text-[#ecebe6]">
                    {ctrl.locked ? 'true' : 'false'}
                  </dd>
                  <dd className="text-[11px] text-[#8d8b84]">UI guard</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#8d8b84]">ab (Gray)</dt>
                  <dd className="mt-1 text-xl font-medium text-[#ecebe6]">
                    0b{ctrl.ab.toString(2).padStart(2, '0')}
                  </dd>
                  <dd className="text-[11px] text-[#8d8b84]">GPIO18/21</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#8d8b84]">stableKeys</dt>
                  <dd className="mt-1 text-xl font-medium text-[#ecebe6]">
                    0x{ctrl.stableKeys.toString(16).toUpperCase()}
                  </dd>
                  <dd className="text-[11px] text-[#8d8b84]">20 ms run</dd>
                </div>
              </dl>
            </div>

            <div className="border-t border-[#ecebe6]/10 pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#ecebe6]">I²S &amp; OLED Screen Page</span>
                <div className="flex items-center gap-1.5">
                  {(['player', 'browse', 'power', 'audio'] as ScreenMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setScreenMode(m)}
                      className={`rounded px-2.5 py-1 font-mono text-[11px] uppercase cursor-pointer transition-colors ${
                        screenMode === m
                          ? 'bg-[#ecebe6] text-[#0b0b0c] font-medium'
                          : 'bg-[#131315] text-[#8d8b84] hover:text-[#ecebe6]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3 font-mono text-xs">
                <div>
                  <dt className="text-[11px] text-[#8d8b84]">I²S BCLK (64×Fs)</dt>
                  <dd className="mt-0.5 text-[#ecebe6]">{track.bclkMhz}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#8d8b84]">PCM ring buffer</dt>
                  <dd className="mt-0.5 text-[#ecebe6]">
                    {ringFill}% ({track.pcmRingMs} ms)
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-[#8d8b84]">Dummy load</dt>
                  <dd className="mt-0.5 flex items-center gap-2">
                    {([16, 32] as const).map((ohm) => (
                      <button
                        key={ohm}
                        type="button"
                        onClick={() => setLoadOhms(ohm)}
                        className={`rounded px-2 py-0.5 text-[11px] cursor-pointer ${
                          loadOhms === ohm
                            ? 'bg-[#d4ab5c] text-[#0b0b0c] font-medium'
                            : 'border border-[#ecebe6]/15 text-[#8d8b84]'
                        }`}
                      >
                        {ohm} Ω
                      </button>
                    ))}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 font-mono text-[11px] text-[#8d8b84]">
                Keys: <kbd className="rounded bg-[#131315] px-1.5 py-0.5 text-[#ecebe6]">←/→</kbd>{' '}
                Track · <kbd className="rounded bg-[#131315] px-1.5 py-0.5 text-[#ecebe6]">Space</kbd>{' '}
                Play · <kbd className="rounded bg-[#131315] px-1.5 py-0.5 text-[#ecebe6]">↑/↓</kbd>{' '}
                Vol · <kbd className="rounded bg-[#131315] px-1.5 py-0.5 text-[#ecebe6]">L</kbd> Lock ·{' '}
                <kbd className="rounded bg-[#131315] px-1.5 py-0.5 text-[#ecebe6]">Esc</kbd> Screen
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
