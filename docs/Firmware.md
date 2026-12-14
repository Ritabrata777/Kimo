# ESP-IDF implementation plan

**Status**  Architecture and portable input code only. No ESP-IDF application has been flashed. No sample rate or decoder throughput is validated. Use [GPIO map](../Main/GPIO.csv) for the physical allocation.

![128 by 64 concept](OLED.svg)

## Playback pipeline

1. Mount FAT using SDSPI with GPIO12 clock, 11 MOSI, 13 MISO and 10 chip select. Check GPIO14 card detection and debounce insertion for 50 ms. Enumerate folders lazily, index paths incrementally, and cancel reads on removal. Start at identification speed, then test 20 MHz before considering higher clocks. A 20 MHz single-bit bus has an ideal 2.5 MB/s ceiling. Filesystem pauses, commands and card stalls reduce that substantially.
2. A storage task fills a 256 KiB PSRAM input ring. A separate decoder task on core 1 uses a bounded FLAC decoder such as a fixed-point libFLAC build with streaming callbacks, or a RIFF parser that walks padded chunks and validates PCM and extensible PCM. Check lengths, channels, rate and depth. Reject unsupported layouts cleanly. Skip embedded art without allocating it. Limit metadata size and decode FLAC Vorbis comments and WAV INFO, with filename fallback.
3. Decode into a 256 KiB PSRAM PCM ring. A high priority TX task drains this into internal DMA-capable RAM. Use two 32-bit I²S slots, Philips timing, signed samples left-aligned, with zeros in unused low bits. Avoid undefined signed shifts by casting to unsigned before left alignment. Keep native sample rate. At unity gain, compare captured digital samples against reference decoded PCM. Register attenuation changes analog output and is intentional.
4. ESP32-S3 is BCLK and WS controller on GPIO15 and 16 with DIN fed from GPIO17. Use 64 BCLK per frame. Configure the TAD5212 target PLL for the applied BCLK and rate, without external MCLK. Check the supported ratios and actual LRCK error with a logic analyzer for both rate families. Treat clock lock failure as mute. Do not reuse the 48 kHz setup blindly.
5. Keep display, UI, NVS and metadata processing on core 0 below the audio tasks. A single I²C owner serializes OLED and DAC operations. DAC mute and gain requests take priority over 16 to 32 byte display chunks. At 400 kHz a 1024-byte frame takes at least 23 ms including ACK bits. Refresh changed pages at up to 5 Hz. Test bus rise time with installed pull-ups. Display track, artist, album, state, elapsed and total time, gain, battery estimate and format. Scroll only clipped text. Update elapsed time from transmitted frames.

## Buffer and timing budget

Bytes/s = sample rate × channels × bytes per stored sample. I²S bytes/s = Fs × 8. Configure eight descriptors, each 256 stereo frames × 8 bytes = 2048 bytes, totalling 16 KiB. Keep descriptors and data internal. PCM time = 262144 / (8 × Fs). DMA time = 16384 / (8 × Fs).

| Fs, kHz | BCLK MHz | Packed WAV 16/24, kB/s | I²S kB/s | PCM ring ms | DMA ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 44.1 | 2.8224 | 176.4 / 264.6 | 352.8 | 743 | 46.4 |
| 48 | 3.072 | 192 / 288 | 384 | 683 | 42.7 |
| 88.2 | 5.6448 | 352.8 / 529.2 | 705.6 | 372 | 23.2 |
| 96 | 6.144 | 384 / 576 | 768 | 341 | 21.3 |
| 192 | 12.288 | 768 / 1152 | 1536 | 171 | 10.7 |

For an initial bounded decoder profile allow at most 8192 samples per channel per FLAC block. One stereo 32-bit block needs 64 KiB. Two such workspaces plus the two rings use 640 KiB of 2048 KiB PSRAM, leaving 1408 KiB before codec internals, filesystem, task overhead, metadata and fragmentation. A 1024-byte OLED framebuffer and a 4096-byte internal staging buffer are separate. The actual decoder may need additional residual and prediction workspaces. Check peak internal heap, largest free DMA block and stack watermarks. The 4 MB flash variant requires a real partition-size check before promising OTA.

## Controls and state

Sample controls.h every millisecond using GPIO4, 5, 6, 7 as active-low key bits 0 through 3. A press needs 20 consecutive samples. Map to previous/up, play-pause/select, next/down and back. Long home requests power menu, with short back dispatched on release if no hold was consumed. Use GPIO7 low wake after waiting for release. Disable radios. Provide a UI unlock action before accepting the wheel. Wire A and B to GPIO18 and 21. Verify polarity from the user viewpoint. Accumulate a full Gray cycle per half dB, reject invalid transitions, apply no acceleration and reset the edge count on lock. Persist only capped settings. The included C header is a starting point, uncompiled here.

Prioritize stopped, prefill, playing, paused, seeking, draining, muted fault and sleep states. NVS holds path, sample offset and volume ceiling. Save on pause, track change or clean shutdown. Resume only after rechecking the file and seeking to a valid frame. Keep flash writes away from critical playback. On ejection or underflow ramp to mute, zero the TX stream, count the event, prefill to at least 75% and restart only after lock. Never replay stale DMA data.

## DAC and power state

Hold USB500 low before configuration and on disconnect or suspend. Monitor PG_N and CHG_N, and use calibrated ADC1 on GPIO1. Debounce charge state changes and show a charging indicator separately from estimated percentage.

Address U4 at 0x50. Start with silence and muted channels. Follow TI section 6.4 for wake timing, wait at least 2 ms for ordinary I²C accesses and 10 ms for channel configuration after wake. Configure 32-bit I²S target operation, single-ended OUT1P and OUT2P headphone drive per Figure 6-15, analog bypass disabled and both negative outputs disabled. Confirm actual register values on the evaluation hardware. Configure channel enables and then power, poll device status and check clocks. Start at −60 dB, use both channels together and keep soft stepping enabled. Never apply positive gain. On rate changes mute and drain before stopping clocks. For sleep, ramp down, disable outputs and follow TI sequencing. Do not depend on firmware for abrupt brownout protection.

## Acceptance gates

Test both depths and both formats at 44.1 and 48 kHz first, then 88.2 and 96. Use high-entropy stereo, long tracks, large metadata, fragmented storage, slow cards, UI scrolling and repeated seeks. Require at least 30 minutes per combination and an overnight mixed playlist with zero underruns, CRC errors or watchdog resets. Log minimum fill level, maximum read stall, decode frames/s, CPU use, actual clock error and heap watermarks. Target sustained decoder throughput at least 1.5× real time and verify worst-case stalls fit the buffering. Test card removal, corruption, low battery and USB attach. Leave 192 kHz disabled unless separately qualified. There are no measured results yet.

[ESP-IDF I²S](https://docs.espressif.com/projects/esp-idf/en/latest/esp32s3/api-reference/peripherals/i2s.html) · [SD pull-ups](https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/sd_pullup_requirements.html) · [TI DAC](https://www.ti.com/lit/ds/symlink/tad5212.pdf)

