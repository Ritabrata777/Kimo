import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { usePrefersReducedMotion } from '../lib/motion';
import { RUNTIME_BUDGET } from '../data/kimoData';

gsap.registerPlugin(ScrollTrigger);

export function HorizontalFeatures() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [impedance, setImpedance] = useState<16 | 32>(16);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || reduced) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth + 128);

      const tween = gsap.to(track, {
        x: () => -getDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${getDist() + 280}`,
          pin: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (barRef.current) {
              barRef.current.style.transform = `scaleX(${self.progress})`;
            }
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    return () => mm.revert();
  }, [reduced]);

  const fc = impedance === 16 ? '9.95 Hz' : '4.97 Hz';
  const loss20 = impedance === 16 ? '−0.96 dB' : '−0.26 dB';
  const powerMax = impedance === 16 ? '62.5 mW' : '31.25 mW';

  return (
    <section
      id="features"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0b0b0c] text-[#ecebe6] border-t border-[#ecebe6]/10"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col justify-center gap-8 px-4 pt-20 pb-12 sm:px-8 lg:h-[100svh] lg:px-16 lg:pt-20 lg:pb-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#ecebe6]/10 pb-4">
          <div>
            <p className="font-mono text-[13px] text-[#d4ab5c]">
              kimo@rev-b1:~# cat Electrical.md Firmware.md
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-medium tracking-[-0.025em] sm:text-4xl lg:text-[42px]">
              Five engineering decisions
            </h2>
          </div>

          <div className="hidden lg:flex items-center gap-3 w-56">
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#8d8b84]">
              Scroll
            </span>
            <div className="h-px flex-1 overflow-hidden bg-[#ecebe6]/15">
              <div ref={barRef} className="h-full origin-left scale-x-0 bg-[#d4ab5c]" />
            </div>
          </div>
        </div>

        <div
          ref={trackRef}
          className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-8 lg:will-change-transform"
        >
          <article className="flex w-full shrink-0 flex-col justify-between rounded-xl border border-[#ecebe6]/12 bg-[#131315] p-7 lg:w-[600px] lg:p-8">
            <div>
              <div className="flex items-center justify-between font-mono text-[12px] text-[#d4ab5c]">
                <span>01 / BUFFERING</span>
                <span className="text-[#8d8b84]">CORE 1 · SDSPI 20 MHz</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-medium text-[#ecebe6] sm:text-[26px]">
                Dual 256 KiB PSRAM rings absorb microSD stalls
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#b4b2aa]">
                A storage task fills a 256 KiB input ring from Hirose microSD (GPIO10–14). A
                fixed-point FLAC or RIFF WAV decoder feeds a 256 KiB PCM ring drained by 16 KiB
                internal DMA descriptors so filesystem pauses never starve I²S.
              </p>
            </div>

            <div className="mt-6 space-y-3 border-t border-[#ecebe6]/10 pt-5 font-mono text-xs">
              <div className="flex items-center justify-between text-[#8d8b84]">
                <span>PSRAM workspace (2048 KiB total)</span>
                <span className="text-[#d4ab5c]">640 KiB reserved</span>
              </div>
              <div className="grid grid-cols-12 gap-1.5 h-6">
                <div className="col-span-3 rounded-sm bg-[#ecebe6]/18 flex items-center justify-center text-[10px] text-[#ecebe6]">
                  256K IN
                </div>
                <div className="col-span-3 rounded-sm bg-[#d4ab5c] flex items-center justify-center text-[10px] text-[#0b0b0c] font-semibold">
                  256K PCM
                </div>
                <div className="col-span-2 rounded-sm bg-[#ecebe6]/12 flex items-center justify-center text-[10px] text-[#ecebe6]">
                  128K WK
                </div>
                <div className="col-span-4 rounded-sm border border-[#ecebe6]/12 flex items-center justify-center text-[10px] text-[#8d8b84]">
                  1408K FREE
                </div>
              </div>
              <div className="flex justify-between text-[11px] text-[#8d8b84]">
                <span>44.1 kHz ring: 743 ms</span>
                <span>DMA window: 46.4 ms</span>
              </div>
            </div>
          </article>

          <article className="flex w-full shrink-0 flex-col justify-between rounded-xl border border-[#ecebe6]/12 bg-[#131315] p-7 lg:w-[560px] lg:p-8">
            <div>
              <div className="flex items-center justify-between font-mono text-[12px] text-[#d4ab5c]">
                <span>02 / CONVERTER</span>
                <span className="text-[#8d8b84]">I²C 0x50 · NO MCLK</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-medium text-[#ecebe6] sm:text-[26px]">
                TI TAD5212 integrated DAC &amp; driver
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#b4b2aa]">
                Avoids a separate charge-pump amplifier and extra noise floor. Firmware boots muted
                at −60 dB, locks its internal PLL from 64-BCLK I²S, and steps gain in 0.5 dB soft
                increments.
              </p>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-[#ecebe6]/10 pt-5">
              <div>
                <dt className="font-mono text-[11px] text-[#8d8b84]">Dynamic range</dt>
                <dd className="mt-1 font-display text-2xl font-medium text-[#ecebe6]">111 dB</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[#8d8b84]">A-weighted SNR</dt>
                <dd className="mt-1 font-display text-2xl font-medium text-[#ecebe6]">110 dB</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[#8d8b84]">THD+N @ 0 dBFS</dt>
                <dd className="mt-1 font-display text-2xl font-medium text-[#d4ab5c]">−94 dB</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] text-[#8d8b84]">Drive @ 16 Ω</dt>
                <dd className="mt-1 font-display text-2xl font-medium text-[#d4ab5c]">62.5 mW</dd>
              </div>
            </dl>
          </article>

          <article className="flex w-full shrink-0 flex-col justify-between rounded-xl border border-[#ecebe6]/12 bg-[#131315] p-7 lg:w-[600px] lg:p-8">
            <div>
              <div className="flex items-center justify-between font-mono text-[12px] text-[#d4ab5c]">
                <span>03 / OUTPUT PHYSICS</span>
                <span className="text-[#8d8b84]">2 × 1000 µF</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-medium text-[#ecebe6] sm:text-[26px]">
                Ground-referenced TRS without hiding the roll-off
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#b4b2aa]">
                A biased capless sleeve can short to USB ground on external gear. Keeping the sleeve
                grounded via two 1000 µF capacitors trades sub-ohm bass impedance for safe
                compatibility.
              </p>
            </div>

            <div className="mt-5 border-t border-[#ecebe6]/10 pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-[#8d8b84]">EARPHONE LOAD:</span>
                <div className="inline-flex rounded border border-[#ecebe6]/15 p-0.5">
                  {([16, 32] as const).map((ohm) => (
                    <button
                      key={ohm}
                      type="button"
                      onClick={() => setImpedance(ohm)}
                      className={`rounded px-2.5 py-0.5 font-mono text-[11px] transition-colors cursor-pointer ${
                        impedance === ohm
                          ? 'bg-[#d4ab5c] text-[#0b0b0c] font-semibold'
                          : 'text-[#8d8b84] hover:text-[#ecebe6]'
                      }`}
                    >
                      {ohm} Ω
                    </button>
                  ))}
                </div>
              </div>

              <svg
                viewBox="0 0 360 80"
                className="mt-3 w-full"
                role="img"
                aria-label="High-pass frequency response curve for 1000 uF coupling capacitor"
              >
                <line x1="28" y1="16" x2="346" y2="16" stroke="rgba(236,235,230,0.12)" strokeDasharray="3 3" />
                <line x1="28" y1="64" x2="346" y2="64" stroke="rgba(236,235,230,0.12)" />
                <path
                  d={
                    impedance === 16
                      ? 'M 28 66 C 74 40, 120 20, 346 16'
                      : 'M 28 50 C 66 26, 108 17, 346 16'
                  }
                  fill="none"
                  stroke="#d4ab5c"
                  strokeWidth="2"
                />
                <circle cx={impedance === 16 ? 105 : 78} cy={impedance === 16 ? 24 : 19} r="3.5" fill="#ecebe6" />
                <text x="28" y="76" fill="#8d8b84" fontSize="9" fontFamily="monospace">
                  5 Hz
                </text>
                <text x="100" y="76" fill="#d4ab5c" fontSize="9" fontFamily="monospace">
                  20 Hz ({loss20})
                </text>
                <text x="312" y="76" fill="#8d8b84" fontSize="9" fontFamily="monospace">
                  1 kHz
                </text>
              </svg>

              <div className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div>
                  <span className="text-[#8d8b84] block text-[10px]">CORNER fc</span>
                  <span className="text-[#ecebe6]">{fc}</span>
                </div>
                <div>
                  <span className="text-[#8d8b84] block text-[10px]">20 Hz LOSS</span>
                  <span className="text-[#d4ab5c]">{loss20}</span>
                </div>
                <div>
                  <span className="text-[#8d8b84] block text-[10px]">1 Vrms MAX</span>
                  <span className="text-[#ecebe6]">{powerMax}</span>
                </div>
              </div>
            </div>
          </article>

          <article className="flex w-full shrink-0 flex-col justify-between rounded-xl border border-[#ecebe6]/12 bg-[#131315] p-7 lg:w-[580px] lg:p-8">
            <div>
              <div className="flex items-center justify-between font-mono text-[12px] text-[#d4ab5c]">
                <span>04 / POWER PATH</span>
                <span className="text-[#8d8b84]">BQ24074 + TPS63001</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-medium text-[#ecebe6] sm:text-[26px]">
                Protected 1S pack &amp; filtered AVDD
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#b4b2aa]">
                USB-C sinks 5 V into a BQ24074 (357 mA typ, NTC monitored on J2). A TPS63001 holds
                3.3 V steady across discharge while Murata FB1 isolates the DAC analog supply.
              </p>
            </div>

            <div className="mt-5 border-t border-[#ecebe6]/10 pt-4">
              <div className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[#8d8b84]">
                Runtime Budget (1500 mAh @ 3.7 V · Radio Off · 4.25 Wh)
              </div>
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-[#ecebe6]/10 text-[10px] text-[#8d8b84]">
                    <th className="pb-1.5 font-normal">Profile</th>
                    <th className="pb-1.5 font-normal">MCU</th>
                    <th className="pb-1.5 font-normal">Load</th>
                    <th className="pb-1.5 text-right font-normal">Est.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ecebe6]/8">
                  {RUNTIME_BUDGET.map((row) => (
                    <tr key={row.profile}>
                      <td className="py-2 text-[#ecebe6]">{row.profile}</td>
                      <td className="py-2 text-[#8d8b84]">{row.mcu}</td>
                      <td className="py-2 text-[#8d8b84]">{row.power}</td>
                      <td className="py-2 text-right font-medium text-[#d4ab5c]">{row.hours}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="flex w-full shrink-0 flex-col justify-between rounded-xl border border-[#ecebe6]/12 bg-[#131315] p-7 lg:w-[560px] lg:p-8">
            <div>
              <div className="flex items-center justify-between font-mono text-[12px] text-[#d4ab5c]">
                <span>05 / 4-LAYER STACKUP</span>
                <span className="text-[#8d8b84]">JLC04161H-3313</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-medium text-[#ecebe6] sm:text-[26px]">
                VIPPO QFN vias &amp; 90 Ω USB field model
              </h3>
              <p className="mt-3 text-[15px] leading-[1.6] text-[#b4b2aa]">
                Main requires filled, planarized, copper-capped vias in exposed thermal pads. A
                SciPy 2D electrostatic solver (<code className="text-[#d4ab5c]">USB_model.py</code>)
                tuned the 52 mm USB pair to 91.15 Ω differential.
              </p>
            </div>

            <div className="mt-5 space-y-1.5 border-t border-[#ecebe6]/10 pt-4 font-mono text-[11px]">
              {[
                { layer: 'F.Cu', spec: '0.035 mm Cu · Signals & QFN pads', accent: true },
                { layer: '3313 Prepreg', spec: '0.0994 mm dielectric', accent: false },
                { layer: 'In1.Cu (GND)', spec: '0.0152 mm solid reference plane', accent: true },
                { layer: 'FR4 Core', spec: '1.265 mm core', accent: false },
                { layer: 'In2.Cu (3V3)', spec: '0.0152 mm power plane', accent: true },
                { layer: 'B.Cu', spec: '0.035 mm Cu · VIPPO capped', accent: false },
              ].map((l) => (
                <div
                  key={l.layer}
                  className="flex items-center justify-between border-b border-[#ecebe6]/8 py-1.5"
                >
                  <span className={l.accent ? 'text-[#d4ab5c] font-medium' : 'text-[#ecebe6]'}>
                    {l.layer}
                  </span>
                  <span className="text-[#8d8b84]">{l.spec}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
