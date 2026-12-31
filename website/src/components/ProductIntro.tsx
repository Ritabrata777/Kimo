import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

const HEADLINE_WORDS = [
  'Two',
  'stacked',
  'boards.',
  'Ten',
  'signals',
  'between',
  'them.',
  'Dedicated',
  'music',
  'without',
  'a',
  'phone.',
];

type InspectTab = 'align' | 'stack';

const ALIGN_PINS = [
  { label: 'H1', x: '5.8%', y: '4.2%' },
  { label: 'H2', x: '94.2%', y: '4.2%' },
  { label: 'J4', x: '34.7%', y: '24.0%' },
  { label: 'J6', x: '14.5%', y: '30.0%' },
  { label: 'J7', x: '84.3%', y: '44.8%' },
  { label: 'H3', x: '5.8%', y: '95.8%' },
  { label: 'H4', x: '94.2%', y: '95.8%' },
];

export function ProductIntro() {
  const sectionRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [splitPct, setSplitPct] = useState(52);
  const [showPins, setShowPins] = useState(true);
  const [tab, setTab] = useState<InspectTab>('align');
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.intro-word', {
        opacity: 0.16,
        y: 12,
        filter: 'blur(3px)',
        stagger: 0.05,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.intro-headline',
          start: 'top 82%',
          end: 'bottom 55%',
          scrub: 0.45,
        },
      });

      gsap.from('.intro-col', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.intro-columns',
          start: 'top 82%',
        },
      });

      if (frameRef.current) {
        gsap.fromTo(
          frameRef.current,
          { clipPath: 'inset(8% 0% 8% 0%)', opacity: 0.35 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: frameRef.current,
              start: 'top 82%',
            },
          }
        );
      }
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section
      id="intro"
      ref={sectionRef}
      className="relative bg-[#0b0b0c] text-[#ecebe6] border-t border-[#ecebe6]/10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-16">
        <p className="font-mono text-[13px] text-[#d4ab5c]">kimo@rev-b1:~# cat README.md</p>

        <h2
          className="intro-headline mt-4 max-w-[1040px] font-display font-medium tracking-[-0.03em] leading-[1.06] text-[#ecebe6]"
          style={{ fontSize: 'clamp(2.1rem, 4.8vw, 4.15rem)' }}
        >
          {HEADLINE_WORDS.map((word, idx) => (
            <span key={idx} className="intro-word inline-block mr-[0.25em]">
              {word}
            </span>
          ))}
        </h2>

        <div className="intro-columns mt-14 grid grid-cols-1 gap-10 md:grid-cols-3">
          <article className="intro-col border-t border-[#ecebe6]/12 pt-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4ab5c]">
              01 / Playback
            </div>
            <h3 className="mt-2.5 font-display text-[20px] font-medium text-[#ecebe6]">
              ESP32-S3 + TI TAD5212
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#b4b2aa]">
              Reads FLAC and WAV tracks from a Hirose microSD card over SPI, decodes into 256 KiB
              PSRAM ring buffers, and drives 32-bit stereo I²S into the TAD5212 headphone driver.
            </p>
          </article>

          <article className="intro-col border-t border-[#ecebe6]/12 pt-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4ab5c]">
              02 / Mechanical split
            </div>
            <h3 className="mt-2.5 font-display text-[20px] font-medium text-[#ecebe6]">
              14 mm serviceable gap
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#b4b2aa]">
              Four insulating M2 spacers separate the two 60 × 96 mm PCBs. Tactile keys and the
              0.96″ OLED live on the removable Front Panel while the Bourns wheel stays on Main.
            </p>
          </article>

          <article className="intro-col border-t border-[#ecebe6]/12 pt-5">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4ab5c]">
              03 / Prototype honesty
            </div>
            <h3 className="mt-2.5 font-display text-[20px] font-medium text-[#ecebe6]">
              Routed &amp; held for review
            </h3>
            <p className="mt-2.5 text-[15px] leading-[1.6] text-[#b4b2aa]">
              Both KiCad 10.0.8 boards pass ERC and DRC with zero violations. Fabrication is held
              pending OLED SKU fit, battery thermistor verification, and dummy-load audio tests.
            </p>
          </article>
        </div>

        <div className="mt-20 border-t border-[#ecebe6]/10 pt-12">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[13px] text-[#d4ab5c]">
                kimo@rev-b1:~# diff Alignment.csv
              </p>
              <h3 className="mt-1.5 font-display text-2xl font-medium tracking-tight text-[#ecebe6] sm:text-3xl">
                Board-to-board alignment
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {tab === 'align' && (
                <button
                  type="button"
                  onClick={() => setShowPins((v) => !v)}
                  className={`rounded-md border px-3 py-1.5 font-mono text-[12px] transition-colors cursor-pointer ${
                    showPins
                      ? 'border-[#d4ab5c]/60 text-[#d4ab5c]'
                      : 'border-[#ecebe6]/15 text-[#8d8b84] hover:text-[#ecebe6]'
                  }`}
                >
                  {showPins ? 'Hide Mating Pins' : 'Show Mating Pins'}
                </button>
              )}

              <div className="inline-flex rounded-md border border-[#ecebe6]/15 bg-[#131315] p-0.5 font-mono text-[12px]">
                <button
                  type="button"
                  onClick={() => setTab('align')}
                  className={`rounded px-3 py-1 transition-colors cursor-pointer ${
                    tab === 'align'
                      ? 'bg-[#ecebe6] text-[#0b0b0c] font-medium'
                      : 'text-[#8d8b84] hover:text-[#ecebe6]'
                  }`}
                >
                  Panel ↔ Main Overlay
                </button>
                <button
                  type="button"
                  onClick={() => setTab('stack')}
                  className={`rounded px-3 py-1 transition-colors cursor-pointer ${
                    tab === 'stack'
                      ? 'bg-[#ecebe6] text-[#0b0b0c] font-medium'
                      : 'text-[#8d8b84] hover:text-[#ecebe6]'
                  }`}
                >
                  Stack Drawing
                </button>
              </div>
            </div>
          </div>

          <div
            ref={frameRef}
            className="overflow-hidden rounded-xl border border-[#ecebe6]/12 bg-[#131315]"
          >
            {tab === 'align' ? (
              <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
                <div className="lg:col-span-6 flex justify-center">
                  <div
                    data-cursor="SLIDE"
                    className="relative aspect-[60/96] w-full max-w-[340px] select-none overflow-hidden rounded-lg bg-[#0b0b0c] p-2"
                  >
                    <img
                      src="/assets/kimo/main-uv.png"
                      width={649}
                      height={1037}
                      alt="Main four-layer PCB aligned at 60 by 96 mm"
                      className="h-full w-full object-contain"
                      loading="lazy"
                    />

                    <div
                      className="absolute inset-2 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                    >
                      <img
                        src="/assets/kimo/panel-uv.png"
                        width={649}
                        height={1037}
                        alt="Front panel two-layer PCB aligned over Main board"
                        className="h-full w-full object-contain"
                        loading="lazy"
                      />
                    </div>

                    {showPins &&
                      ALIGN_PINS.map((pin) => (
                        <div
                          key={pin.label}
                          style={{ left: pin.x, top: pin.y }}
                          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
                        >
                          <span className="block h-3 w-3 rounded-full border border-[#d4ab5c] bg-[#0b0b0c]/75" />
                          <span className="mt-0.5 block rounded bg-[#0b0b0c]/85 px-1 font-mono text-[9px] text-[#d4ab5c]">
                            {pin.label}
                          </span>
                        </div>
                      ))}

                    <div
                      aria-hidden="true"
                      style={{ left: `${splitPct}%` }}
                      className="pointer-events-none absolute inset-y-0 w-px bg-[#d4ab5c]"
                    >
                      <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4ab5c] bg-[#0b0b0c] px-1.5 py-0.5 font-mono text-[9px] text-[#d4ab5c]">
                        ↔
                      </div>
                    </div>

                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={splitPct}
                      onChange={(e) => setSplitPct(Number(e.target.value))}
                      aria-label="Compare Front Panel and Main Board alignment"
                      className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                    />
                  </div>
                </div>

                <div className="lg:col-span-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-[#ecebe6]/10 pb-3 font-mono text-xs">
                    <span className="text-[#d4ab5c]">LEFT: FRONT PANEL (2L)</span>
                    <span className="text-[#b4b2aa]">{splitPct}%</span>
                    <span className="text-[#ecebe6]">RIGHT: MAIN BOARD (4L)</span>
                  </div>

                  <p className="text-[15px] leading-[1.6] text-[#b4b2aa]">
                    Drag across the board to verify mechanical parity. Ten Samtec contacts (<code className="text-[#d4ab5c]">J4</code>,{' '}
                    <code className="text-[#d4ab5c]">J6</code>, <code className="text-[#d4ab5c]">J7</code>) and four M2 holes (<code className="text-[#d4ab5c]">H1</code>–<code className="text-[#d4ab5c]">H4</code>) align identically in the common front
                    view across a 14 mm spacer gap.
                  </p>

                  <dl className="grid grid-cols-1 gap-3 border-t border-[#ecebe6]/10 pt-4 sm:grid-cols-2 font-mono text-[12px]">
                    <div className="border-b border-[#ecebe6]/8 pb-2.5">
                      <dt className="text-[#8d8b84]">J4 · OLED LINK</dt>
                      <dd className="mt-0.5 text-[#ecebe6]">GND, 3V3, SCL, SDA</dd>
                    </div>
                    <div className="border-b border-[#ecebe6]/8 pb-2.5">
                      <dt className="text-[#8d8b84]">J6 · KEYS</dt>
                      <dd className="mt-0.5 text-[#ecebe6]">PREV, PLAY, NEXT, GND</dd>
                    </div>
                    <div className="border-b border-[#ecebe6]/8 pb-2.5">
                      <dt className="text-[#8d8b84]">J7 · BACK</dt>
                      <dd className="mt-0.5 text-[#ecebe6]">HOME, GND</dd>
                    </div>
                    <div className="border-b border-[#ecebe6]/8 pb-2.5">
                      <dt className="text-[#8d8b84]">MATING RANGE</dt>
                      <dd className="mt-0.5 text-[#d4ab5c]">5.43 mm pin in 3.68–6.35 mm</dd>
                    </div>
                  </dl>
                </div>
              </div>
            ) : (
              <div className="bg-[#f2f2ec] p-4 sm:p-8">
                <img
                  src="/assets/kimo/stack.png"
                  width={1860}
                  height={1302}
                  alt="KIMO B1 stack assembly diagram showing front panel, main board, and 14 mm side view"
                  className="mx-auto w-full max-w-[1120px] h-auto rounded-lg object-contain"
                  loading="lazy"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
