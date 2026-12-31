import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ALIGNMENT_CONTACTS,
  ARCHITECTURE_BLOCKS,
  GPIO_MAP,
  I2S_BUDGET,
} from '../data/kimoData';
import { usePrefersReducedMotion } from '../lib/motion';

gsap.registerPlugin(ScrollTrigger);

type RefTab = 'specs' | 'gpio' | 'timing' | 'alignment';

const HARDWARE_SPECS = [
  { label: 'MCU', value: 'ESP32-S3-MINI-1-N4R2 (4 MB Flash, 2 MB PSRAM, radio disabled)' },
  { label: 'DAC + Amp', value: 'TI TAD5212IRGER · I²C 0x50 · 110 dB SNR · 62.5 mW @ 16 Ω' },
  { label: 'Output Stage', value: '2 × 1000 µF Panasonic EEE-FK0J102P · ground-ref 3.5 mm TRS' },
  { label: 'Display', value: '0.96″ SSD1306 128 × 64 OLED via 400 kHz I²C (Panel J8)' },
  { label: 'Storage', value: 'Hirose DM3AT-SF-PEJM5 microSD over 20 MHz SDSPI + GPIO14 detect' },
  { label: 'Controls', value: '4 × Panasonic EVQ-PE105K keys + Bourns PEC09 side volume wheel' },
  { label: 'Power', value: 'USB-C 5 V sink → BQ24074 (357 mA) + TPS63001 3.3 V + FB1 AVDD' },
  { label: 'Boards', value: '60 × 96 mm · 4L Main (JLC04161H-3313 VIPPO) + 2L Panel · 14 mm gap' },
  { label: 'Firmware', value: 'ESP-IDF plan: dual 256 KiB PSRAM rings, 16 KiB DMA, FLAC/WAV' },
  { label: 'CAD Status', value: 'KiCad 10.0.8 · 0 ERC / 0 DRC · Fabrication held for prototype review' },
];

export function ArchitectureSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedId, setSelectedId] = useState<string>('esp32');
  const [tab, setTab] = useState<RefTab>('specs');
  const reduced = usePrefersReducedMotion();

  const selectedBlock =
    ARCHITECTURE_BLOCKS.find((b) => b.id === selectedId) ?? ARCHITECTURE_BLOCKS[0];

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;

    const ctx = gsap.context(() => {
      gsap.from('.arch-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 80%',
        },
      });
    }, section);

    return () => ctx.revert();
  }, [reduced]);

  const renderTier = (tierLabel: string, domain: 'playback' | 'control' | 'power') => (
    <div className="border-t border-[#ecebe6]/10 pt-5">
      <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8d8b84]">
        {tierLabel}
      </div>
      <div className="flex flex-wrap gap-2.5">
        {ARCHITECTURE_BLOCKS.filter((b) => b.domain === domain).map((b) => {
          const active = b.id === selectedId;
          const linked = selectedBlock.linksTo.includes(b.id);
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedId(b.id)}
              className={`rounded-md border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#d4ab5c] bg-[#d4ab5c] text-[#0b0b0c]'
                  : linked
                    ? 'border-[#d4ab5c]/50 bg-[#131315] text-[#ecebe6]'
                    : 'border-[#ecebe6]/12 bg-[#131315] text-[#ecebe6] hover:border-[#ecebe6]/35'
              }`}
            >
              <div className="font-mono text-[12px] font-medium">{b.title}</div>
              <div
                className={`mt-0.5 font-mono text-[11px] ${
                  active ? 'text-[#0b0b0c]/80' : 'text-[#8d8b84]'
                }`}
              >
                {b.subtitle}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="relative bg-[#0b0b0c] text-[#ecebe6] border-t border-[#ecebe6]/10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-16">
        <div className="arch-reveal mb-12 flex flex-wrap items-end justify-between gap-4 border-b border-[#ecebe6]/10 pb-5">
          <div>
            <p className="font-mono text-[13px] text-[#d4ab5c]">
              kimo@rev-b1:~# ls hardware/
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-medium tracking-[-0.025em] sm:text-4xl lg:text-[42px]">
              Signal, power, and specifications
            </h2>
          </div>
          <p className="max-w-md text-[15px] text-[#b4b2aa]">
            Select any block to inspect its part number, bus routing, and design constraints from
            the KIMO B1 schematic.
          </p>
        </div>

        <div className="arch-reveal grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            {renderTier('01 / Playback path', 'playback')}
            <div aria-hidden="true" className="pl-2 font-mono text-xs text-[#d4ab5c]">
              ▾
            </div>
            {renderTier('02 / Human interface', 'control')}
            <div aria-hidden="true" className="pl-2 font-mono text-xs text-[#d4ab5c]">
              ▾
            </div>
            {renderTier('03 / Power & rails', 'power')}
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-20 rounded-xl border border-[#ecebe6]/12 bg-[#131315] p-6 sm:p-8">
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4ab5c]">
                <span>{selectedBlock.domain} block</span>
                <span className="text-[#8d8b84]">{selectedBlock.part}</span>
              </div>

              <h3 className="mt-3 font-display text-2xl font-medium text-[#ecebe6]">
                {selectedBlock.title}
              </h3>

              <div className="mt-4 border-y border-[#ecebe6]/10 py-2.5 font-mono text-xs text-[#b4b2aa]">
                <span className="text-[#d4ab5c] mr-2">BUS</span>
                {selectedBlock.bus}
              </div>

              <ul className="mt-5 space-y-3">
                {selectedBlock.notes.map((note) => (
                  <li key={note} className="flex items-start gap-2.5 text-[14px] text-[#b4b2aa]">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#d4ab5c]" />
                    <span className="leading-relaxed">{note}</span>
                  </li>
                ))}
              </ul>

              {selectedBlock.linksTo.length > 0 && (
                <div className="mt-6 border-t border-[#ecebe6]/10 pt-4">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#8d8b84]">
                    Connected downstream:
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedBlock.linksTo.map((targetId) => {
                      const target = ARCHITECTURE_BLOCKS.find((b) => b.id === targetId);
                      if (!target) return null;
                      return (
                        <button
                          key={targetId}
                          type="button"
                          onClick={() => setSelectedId(targetId)}
                          className="rounded border border-[#ecebe6]/15 bg-[#0b0b0c] px-2.5 py-1 font-mono text-[11px] text-[#ecebe6] hover:border-[#d4ab5c] cursor-pointer"
                        >
                          → {target.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="arch-reveal mt-20 border-t border-[#ecebe6]/10 pt-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <h3 className="font-display text-2xl font-medium text-[#ecebe6]">
              Technical reference
            </h3>

            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Reference tables">
              {[
                { id: 'specs', label: 'Overview Specs' },
                { id: 'gpio', label: 'GPIO Map (25)' },
                { id: 'timing', label: 'I²S & PSRAM' },
                { id: 'alignment', label: 'Alignment.csv' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id as RefTab)}
                  className={`rounded-md px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                    tab === t.id
                      ? 'bg-[#ecebe6] text-[#0b0b0c] font-medium'
                      : 'bg-[#131315] text-[#8d8b84] hover:text-[#ecebe6]'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {tab === 'specs' ? (
            <dl className="grid grid-cols-1 gap-x-10 gap-y-5 md:grid-cols-2">
              {HARDWARE_SPECS.map((s) => (
                <div key={s.label} className="border-t border-[#ecebe6]/10 pt-3.5">
                  <dt className="font-mono text-[12px] uppercase tracking-[0.06em] text-[#8d8b84]">
                    {s.label}
                  </dt>
                  <dd className="mt-1 text-[15px] text-[#ecebe6]">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="kimo-scroll overflow-x-auto rounded-xl border border-[#ecebe6]/10 bg-[#131315] p-5">
              {tab === 'gpio' && (
                <table className="w-full min-w-[640px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#ecebe6]/10 font-mono text-[10px] uppercase tracking-wider text-[#8d8b84]">
                      <th className="py-2.5 pr-4 font-normal">GPIO</th>
                      <th className="py-2.5 pr-4 font-normal">Pad</th>
                      <th className="py-2.5 pr-4 font-normal">Net</th>
                      <th className="py-2.5 font-normal">Function</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ecebe6]/8">
                    {GPIO_MAP.map((g) => (
                      <tr key={g.gpio + g.net}>
                        <td className="py-2 pr-4 font-mono text-[#d4ab5c]">GPIO{g.gpio}</td>
                        <td className="py-2 pr-4 font-mono text-[#8d8b84]">{g.pad}</td>
                        <td className="py-2 pr-4 font-mono text-[#ecebe6]">{g.net}</td>
                        <td className="py-2 text-[#b4b2aa]">{g.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {tab === 'timing' && (
                <table className="w-full min-w-[680px] text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#ecebe6]/10 text-[10px] uppercase tracking-wider text-[#8d8b84]">
                      <th className="py-2.5 pr-4 font-normal">Sample Rate</th>
                      <th className="py-2.5 pr-4 font-normal">64× BCLK</th>
                      <th className="py-2.5 pr-4 font-normal">Packed WAV 16/24</th>
                      <th className="py-2.5 pr-4 font-normal">I²S Rate</th>
                      <th className="py-2.5 pr-4 font-normal">PCM Ring</th>
                      <th className="py-2.5 pr-4 font-normal">DMA</th>
                      <th className="py-2.5 font-normal">Plan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ecebe6]/8">
                    {I2S_BUDGET.map((r) => (
                      <tr key={r.fs}>
                        <td className="py-2.5 pr-4 text-[#ecebe6]">{r.fs}</td>
                        <td className="py-2.5 pr-4 text-[#d4ab5c]">{r.bclk}</td>
                        <td className="py-2.5 pr-4 text-[#b4b2aa]">{r.wavRate}</td>
                        <td className="py-2.5 pr-4 text-[#b4b2aa]">{r.i2sRate}</td>
                        <td className="py-2.5 pr-4 text-[#ecebe6]">{r.ringMs}</td>
                        <td className="py-2.5 pr-4 text-[#8d8b84]">{r.dmaMs}</td>
                        <td className="py-2.5 text-[#8d8b84]">{r.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {tab === 'alignment' && (
                <table className="w-full min-w-[600px] text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-[#ecebe6]/10 text-[10px] uppercase tracking-wider text-[#8d8b84]">
                      <th className="py-2.5 pr-4 font-normal">Ref</th>
                      <th className="py-2.5 pr-4 font-normal">Origin X / Y (mm)</th>
                      <th className="py-2.5 pr-4 font-normal">Signals (Pin Order)</th>
                      <th className="py-2.5 font-normal">Copper Sides</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ecebe6]/8">
                    {ALIGNMENT_CONTACTS.map((a) => (
                      <tr key={a.pad}>
                        <td className="py-2.5 pr-4 text-[#d4ab5c]">{a.pad}</td>
                        <td className="py-2.5 pr-4 text-[#ecebe6]">
                          ({a.xMm.toFixed(1)}, {a.yMm.toFixed(1)})
                        </td>
                        <td className="py-2.5 pr-4 text-[#b4b2aa]">{a.net}</td>
                        <td className="py-2.5 text-[#8d8b84]">{a.sides}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
