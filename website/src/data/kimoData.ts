export const GITHUB_URL = 'https://github.com/Ritabrata777/Kimo';

export interface GpioPin {
  gpio: string;
  pad: string;
  pin: string;
  net: string;
  role: string;
}

export const GPIO_MAP: GpioPin[] = [
  { gpio: '0', pad: '4', pin: 'IO0', net: 'BOOT', role: 'Boot mode strap / test point TP3' },
  { gpio: '1', pad: '5', pin: 'IO1', net: 'VBAT_ADC', role: 'Battery voltage divider (R13/R14 200k/100k)' },
  { gpio: '2', pad: '6', pin: 'IO2', net: 'CHG_N', role: 'BQ24074 active-low charge status' },
  { gpio: '4', pad: '8', pin: 'IO4', net: 'PREV', role: 'Front panel SW1 Previous / Up (active-low)' },
  { gpio: '5', pad: '9', pin: 'IO5', net: 'PLAY', role: 'Front panel SW2 Play / Select (active-low)' },
  { gpio: '6', pad: '10', pin: 'IO6', net: 'NEXT', role: 'Front panel SW3 Next / Down (active-low)' },
  { gpio: '7', pad: '11', pin: 'IO7', net: 'HOME', role: 'Front panel SW4 Back / Home / Wake (active-low)' },
  { gpio: '8', pad: '12', pin: 'IO8', net: 'SDA', role: 'Shared 400 kHz I²C (OLED + TAD5212 @ 0x50)' },
  { gpio: '9', pad: '13', pin: 'IO9', net: 'SCL', role: 'Shared 400 kHz I²C clock (4.7 kΩ pull-ups)' },
  { gpio: '10', pad: '14', pin: 'IO10', net: 'SD_CS', role: 'microSD SPI chip select' },
  { gpio: '11', pad: '15', pin: 'IO11', net: 'SD_MOSI', role: 'microSD SPI MOSI (22 Ω series)' },
  { gpio: '12', pad: '16', pin: 'IO12', net: 'SD_CLK_SRC', role: 'microSD SPI clock (20 MHz target)' },
  { gpio: '13', pad: '17', pin: 'IO13', net: 'SD_MISO', role: 'microSD SPI MISO' },
  { gpio: '14', pad: '18', pin: 'IO14', net: 'SD_DET', role: 'Card detect switch (50 ms debounce)' },
  { gpio: '15', pad: '19', pin: 'IO15', net: 'BCLK_SRC', role: 'I²S bit clock (64 BCLK/frame, TP10)' },
  { gpio: '16', pad: '20', pin: 'IO16', net: 'LRCK_SRC', role: 'I²S word select / WS (TP11)' },
  { gpio: '17', pad: '21', pin: 'IO17', net: 'DATA_SRC', role: 'I²S stereo serial data (TP12)' },
  { gpio: '18', pad: '22', pin: 'IO18', net: 'ENC_A', role: 'Bourns PEC09 quadrature channel A' },
  { gpio: '19', pad: '23', pin: 'USB_D-', net: 'USB_DM', role: 'Native USB D− (90 Ω differential pair)' },
  { gpio: '20', pad: '24', pin: 'USB_D+', net: 'USB_DP', role: 'Native USB D+ (90 Ω differential pair)' },
  { gpio: '21', pad: '25', pin: 'IO21', net: 'ENC_B', role: 'Bourns PEC09 quadrature channel B' },
  { gpio: '38', pad: '34', pin: 'IO38', net: 'USB500', role: 'BQ24074 EN1 USB100/USB500 limit control' },
  { gpio: '43', pad: '39', pin: 'TXD0', net: 'TXD', role: 'UART0 console TX (TP4)' },
  { gpio: '44', pad: '40', pin: 'RXD0', net: 'RXD', role: 'UART0 console RX (TP5)' },
  { gpio: '47', pad: '27', pin: 'IO47', net: 'PG_N', role: 'BQ24074 active-low power good' },
];

export interface I2sBudgetRow {
  fs: string;
  bclk: string;
  wavRate: string;
  i2sRate: string;
  ringMs: string;
  dmaMs: string;
  status: string;
}

export const I2S_BUDGET: I2sBudgetRow[] = [
  { fs: '44.1 kHz', bclk: '2.8224 MHz', wavRate: '176.4 / 264.6 kB/s', i2sRate: '352.8 kB/s', ringMs: '743 ms', dmaMs: '46.4 ms', status: 'Primary target' },
  { fs: '48.0 kHz', bclk: '3.072 MHz', wavRate: '192 / 288 kB/s', i2sRate: '384.0 kB/s', ringMs: '683 ms', dmaMs: '42.7 ms', status: 'Primary target' },
  { fs: '88.2 kHz', bclk: '5.6448 MHz', wavRate: '352.8 / 529.2 kB/s', i2sRate: '705.6 kB/s', ringMs: '372 ms', dmaMs: '23.2 ms', status: 'Phase 2 target' },
  { fs: '96.0 kHz', bclk: '6.144 MHz', wavRate: '384 / 576 kB/s', i2sRate: '768.0 kB/s', ringMs: '341 ms', dmaMs: '21.3 ms', status: 'Phase 2 target' },
  { fs: '192.0 kHz', bclk: '12.288 MHz', wavRate: '768 / 1152 kB/s', i2sRate: '1536.0 kB/s', ringMs: '171 ms', dmaMs: '10.7 ms', status: 'Disabled unless qualified' },
];

export interface RuntimeScenario {
  profile: string;
  mcu: string;
  card: string;
  oled: string;
  audio: string;
  power: string;
  hours: string;
}

export const RUNTIME_BUDGET: RuntimeScenario[] = [
  { profile: 'Light playback', mcu: '65 mA', card: '10 mA', oled: '5 mA', audio: '15 mA', power: '0.314 W', hours: '13.5 h' },
  { profile: 'Planning baseline', mcu: '100 mA', card: '25 mA', oled: '10 mA', audio: '25 mA', power: '0.528 W', hours: '8.0 h' },
  { profile: 'Heavy decode / UI', mcu: '160 mA', card: '60 mA', oled: '20 mA', audio: '40 mA', power: '0.924 W', hours: '4.6 h' },
];

export interface AlignmentContact {
  pad: string;
  xMm: number;
  yMm: number;
  net: string;
  sides: string;
}

export const ALIGNMENT_CONTACTS: AlignmentContact[] = [
  { pad: 'H1–H4', xMm: 3.5, yMm: 4.0, net: 'M2 Clearance (4 corners)', sides: 'F.Cu ↔ F.Cu' },
  { pad: 'J4:1–4', xMm: 17.0, yMm: 23.0, net: 'GND, 3V3, SCL, SDA', sides: 'Main F.Cu ↔ Panel B.Cu' },
  { pad: 'J6:1–4', xMm: 8.7, yMm: 25.0, net: 'PREV, PLAY, NEXT, GND', sides: 'Main F.Cu ↔ Panel B.Cu' },
  { pad: 'J7:1–2', xMm: 49.3, yMm: 43.0, net: 'HOME, GND', sides: 'Main F.Cu ↔ Panel B.Cu' },
];

export interface SimulatorTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  format: 'FLAC' | 'WAV';
  sampleRateHz: number;
  sampleRateLabel: string;
  bitDepth: number;
  bclkMhz: string;
  pcmRingMs: number;
  durationSec: number;
  baseFreq: number;
  scaleIntervals: number[];
}

export const SIMULATOR_TRACKS: SimulatorTrack[] = [
  {
    id: 'night-train',
    title: 'Night train',
    artist: 'KIMO Reference',
    album: 'OLED.svg / B1',
    format: 'FLAC',
    sampleRateHz: 44100,
    sampleRateLabel: '44.1 kHz',
    bitDepth: 16,
    bclkMhz: '2.8224 MHz',
    pcmRingMs: 743,
    durationSec: 232,
    baseFreq: 196.0,
    scaleIntervals: [0, 3, 7, 10, 12, 10, 7, 5],
  },
  {
    id: 'copper-stack',
    title: 'Copper & FR4',
    artist: 'Four-Layer Suite',
    album: 'JLC04161H-3313',
    format: 'WAV',
    sampleRateHz: 48000,
    sampleRateLabel: '48.0 kHz',
    bitDepth: 24,
    bclkMhz: '3.072 MHz',
    pcmRingMs: 683,
    durationSec: 194,
    baseFreq: 220.0,
    scaleIntervals: [0, 4, 7, 11, 14, 11, 7, 4],
  },
  {
    id: 'ferrite-rail',
    title: 'Ferrite AVDD',
    artist: 'TAD5212 Test',
    album: 'I2C Addr 0x50',
    format: 'FLAC',
    sampleRateHz: 88200,
    sampleRateLabel: '88.2 kHz',
    bitDepth: 24,
    bclkMhz: '5.6448 MHz',
    pcmRingMs: 372,
    durationSec: 268,
    baseFreq: 164.81,
    scaleIntervals: [0, 2, 7, 9, 12, 14, 9, 7],
  },
  {
    id: 'sub-ohm-rolloff',
    title: '9.95 Hz Corner',
    artist: '1000 uF Coupling',
    album: '16 Ohm Load',
    format: 'FLAC',
    sampleRateHz: 96000,
    sampleRateLabel: '96.0 kHz',
    bitDepth: 24,
    bclkMhz: '6.144 MHz',
    pcmRingMs: 341,
    durationSec: 215,
    baseFreq: 146.83,
    scaleIntervals: [0, 5, 7, 10, 12, 15, 12, 7],
  },
];

export interface ArchitectureBlock {
  id: string;
  domain: 'playback' | 'control' | 'power';
  title: string;
  subtitle: string;
  part: string;
  bus: string;
  notes: string[];
  linksTo: string[];
}

export const ARCHITECTURE_BLOCKS: ArchitectureBlock[] = [
  {
    id: 'microsd',
    domain: 'playback',
    title: 'microSD Storage',
    subtitle: 'SPI + Card Detect',
    part: 'Hirose DM3AT-SF-PEJM5 (J3)',
    bus: 'SDSPI @ 20 MHz · GPIO10–14',
    notes: [
      '2.5 MB/s ideal single-bit SPI ceiling before filesystem stalls',
      'GPIO14 card detect debounced for 50 ms; cancels reads on removal',
      'Streams FAT32 FLAC/WAV files into 256 KiB PSRAM input ring',
    ],
    linksTo: ['esp32'],
  },
  {
    id: 'esp32',
    domain: 'playback',
    title: 'ESP32-S3-MINI-1-N4R2',
    subtitle: 'Decode + DMA + UI',
    part: 'Espressif U1 (4 MB Flash / 2 MB PSRAM)',
    bus: 'Core 1 Audio · Core 0 UI/I²C',
    notes: [
      'Core 1 decodes FLAC (fixed-point libFLAC) or RIFF WAV into 256 KiB PCM ring',
      '16 KiB internal DMA (8 × 2048 B descriptors) drives 32-bit stereo I²S',
      'Radio stays off to preserve power budget and minimize analog noise',
    ],
    linksTo: ['tad5212', 'oled', 'controls', 'usb'],
  },
  {
    id: 'tad5212',
    domain: 'playback',
    title: 'TI TAD5212',
    subtitle: 'DAC + HP Driver',
    part: 'TAD5212IRGER (U4) · I²C 0x50',
    bus: '64 BCLK/frame I²S · No MCLK',
    notes: [
      '110 dB A-weighted SNR, 111 dB dynamic range, −94 dB THD+N @ 0 dBFS',
      'Single-ended OUT1P/OUT2P drive; negative outputs disabled',
      '0.5 dB programmable soft-stepping; boots muted at −60 dB',
    ],
    linksTo: ['coupling'],
  },
  {
    id: 'coupling',
    domain: 'playback',
    title: 'AC Coupling & TRS',
    subtitle: '2 × 1000 µF + 3.5 mm Jack',
    part: 'Panasonic EEE-FK0J102P + CUI SJ1-3513N',
    bus: 'Ground-referenced stereo output',
    notes: [
      'fc = 9.95 Hz at 16 Ω (−0.96 dB @ 20 Hz) and 4.97 Hz at 32 Ω (−0.26 dB)',
      'Ground-referenced sleeve safely mates with external grounded amplifiers',
      'Bidirectional PESD5V0X1BL diodes + 10 kΩ bleed resistors on L/R',
    ],
    linksTo: [],
  },
  {
    id: 'controls',
    domain: 'control',
    title: 'Tactile & Rotary UI',
    subtitle: '4 Keys + PEC09 Wheel',
    part: 'Panasonic EVQ-PE105K + Bourns PEC09',
    bus: '1 kHz poll · controls.h',
    notes: [
      '20 ms consecutive sample debounce on PREV, PLAY, NEXT, HOME',
      'Full Gray-code quadrature validation on GPIO18 & GPIO21',
      'UI lock guard prevents accidental pocket volume jumps',
    ],
    linksTo: ['esp32'],
  },
  {
    id: 'oled',
    domain: 'control',
    title: '0.96" SSD1306 OLED',
    subtitle: '128 × 64 Panel Header',
    part: 'Panel J8 (4-pin I²C @ 3.3 V)',
    bus: '400 kHz I²C · ≤ 5 Hz page refresh',
    notes: [
      'Single I²C mutex prioritizes DAC gain/mute over 16–32 B display chunks',
      '1024-byte framebuffer updates elapsed time from transmitted I²S frames',
      'Clearance notched at top of Panel PCB for ESP32-S3 antenna',
    ],
    linksTo: ['esp32'],
  },
  {
    id: 'usb',
    domain: 'power',
    title: 'USB-C + BQ24074',
    subtitle: '5 V Sink + Power Path',
    part: 'HRO TYPE-C-31-M-12 + TI BQ24074 (U2)',
    bus: '90 Ω diff pair + 357 mA charge',
    notes: [
      'Separate 5.1 kΩ CC pull-downs + 22 Ω series + ESD protection',
      'SYS power-path output feeds converter; J2 accepts protected 1S pack + NTC',
      'USB100 default at boot; GPIO38 selects USB500 only after host permission',
    ],
    linksTo: ['tps63001'],
  },
  {
    id: 'tps63001',
    domain: 'power',
    title: 'TPS63001 + FB1 AVDD',
    subtitle: '3.3 V Buck-Boost + Isolation',
    part: 'TI TPS63001 (U3) + Murata FB1 600 Ω',
    bus: 'Forced PWM 3.3 V Digital & Filtered AVDD',
    notes: [
      '2.2 µH Bourns SRN4018 inductor supplies stable 3.3 V across 1S discharge',
      'Murata BLM18PG601SN1D ferrite bead + local decoupling isolates DAC AVDD',
      'VBAT_ADC divider (R13/R14) samples pack voltage via GPIO1 (14 µA draw)',
    ],
    linksTo: ['esp32', 'tad5212'],
  },
];
