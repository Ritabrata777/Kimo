# KIMO B1 | Electrical review

## 1  |  Decision summary

I selected an ESP32-S3-MINI-1-N4R2, with 4 MB flash and 2 MB PSRAM, and a TI TAD5212 in software control mode. The latter combines the converter and the stereo headphone power stage. A second amplifier would consume board area and add its own input and output noise. Use the two positive outputs in independent single-ended headphone mode, with the negative outputs disabled. Each channel has a series capacitor, a discharge resistor and bidirectional ESD protection. The jack sleeve is grounded. Never configure the negative pins as a common return in this layout.

| Option | Relevant published typical figures | Circuit and decision |
| --- | --- | --- |
| PCM5102A plus TPA6132A2 | DAC 2.1 Vrms, 1 kΩ minimum, 112 dB SNR and −93 dB THD+N at −1 dBFS. Amp 25 mW class, 100 dB SNR at 20 mW, 0.02% THD+N at 20 mW and 1 kHz under TI test conditions. | 3.3 V DAC, separate amplifier and charge pump, input attenuation needed. No fine register gain control on this pair. The DAC alone cannot drive this load. |
| TAD5242 | 120 dB differential line dynamic range, 110 dB pseudo-differential headphone dynamic range, −100 dB differential line THD+N, up to 62.5 mW at 16 Ω. | 1.8 or 3.3 V analog domain, integrated driver. Hardware configuration makes register volume less convenient. A software volume stage could instead attenuate the PCM stream. |
| MAX9850 | 87.5 dB DAC dynamic range, 90 dB A weighted headphone SNR, amplifier −90 dB THD+N at 60 mW into 16 Ω, 95 mW at 1% and 3 V under the stated gain conditions. | 1.8 to 3.6 V, integrated DirectDrive output avoids large capacitors. 48 kHz ceiling excludes future 96 kHz. |
| TAD5112 | 107 dB single-ended SNR at 3.3 V in the line test, 110 dB headline differential dynamic range, −101 dB headline THD+N, up to 62.5 mW at 16 Ω. | Programmable alternative with headphone stage. Requalify electrical, register and layout differences before any change. |
| **TAD5212IRGER** | 3.3 V single-ended headphone rows give 110 dB A weighted SNR, 111 dB dynamic range and −94 dB THD+N at 0 dBFS. TI lists 62.5 mW into 16 Ω at <0.1% THD+N. | 3.3 V I/O and filtered 3.3 V AVDD. 0.5 dB programmable soft steps, integrated driver. I²C 0x50 with ADDR grounded. Requires careful QFN assembly. |

Test loads, gain, bandwidth and weighting vary. Line results cannot rank loaded headphone hiss. See the electrical characteristics in each linked data sheet. The TI headphone figures are reference conditions, including a 48 kHz test with different clocking from this proposal. B1 performance is unknown.

## 2  |  IEM limits and a decision before manufacture

* With nominal 1 Vrms full scale, P = V²/R gives 31.25 mW into 32 Ω or 62.5 mW into 16 Ω per channel. The latter requires 62.5 mA rms and 88.4 mA peak per side. These are load calculations, not simultaneous low-distortion guarantees.
* A 110 dB ratio referenced to 1 V implies 1 × 10^(−110/20) = 3.16 µVrms A weighted. For a hypothetical 110 dB SPL/mW, 16 Ω earphone this corresponds to about 18 dB SPL equivalent using 110 + 10 log10(V² × 1000/16). Sensitivity versus frequency and actual idle noise matter. Very sensitive IEMs may hiss. Measure idle, mute and low-level signal noise separately.
* C23 and C24 are 1000 µF each. With negligible source resistance, fc = 1/(2πRC) gives 9.95 Hz at 16 Ω and 4.97 Hz at 32 Ω. Loss at 20 Hz is 10 log10(1+(fc/20)²), about 0.96 and 0.26 dB. At −20% capacitance the 16 Ω loss rises to 1.42 dB. The capacitor alone has 7.96 Ω reactance at 20 Hz and 0.159 Ω at 1 kHz. ESR and driver impedance add to this. **B1 cannot meet a sub-ohm output target across the entire band.** This is the most important audio compromise.
* Ground-referenced TRS was chosen for compatibility with external grounded equipment. A biased active sleeve can short to USB ground. If sub-ohm bass performance is mandatory, rework this section around a ground-referenced capless driver and repeat noise, DC, stability and gain checks. Never bridge the capacitors on this design.
* Boot muted at −60 dB. The example control code caps commissioning at −30 dB, equivalent to 31.6 mVrms or 0.0625 mW into 16 Ω at nominal full scale. Even this could reach 98 dB SPL with the example IEM. There is no universal safe gain setting. Use dummy loads first. Apply a lower calibrated ceiling based on sensitivity, exposure and measured gain before listening.
* The output bias charges large capacitors. A 10 kΩ bleed with 1000 µF has a 10 s time constant without a load. Soft stepping alone cannot guarantee pop suppression during connection, brownout or shutdown. Scope turn-on, insertion, pause, cable removal and reset. Add hardware muting or jack detection if necessary before listening tests.

## 3  |  Battery and charging review

J1 has separate 5.1 kΩ CC pull-downs, common orientation pairs, 22 Ω source resistors and ESD diodes. USB is a 5 V sink. No PD negotiation is present. U2 is a BQ24074, with 4.2 V battery regulation and nominal 4.4 V regulated OUT when sufficient input is available. Battery operation follows the power path and cannot be treated as a constant 4.4 V rail.

J2 requires a keyed, factory-protected, single-cell pack. Pin 1 is positive, pin 2 is the pack NTC referenced to negative and pin 3 is negative. Require documented overcharge, overdischarge, short-circuit and overcurrent cutoffs, permitted charge current and matching temperature limits. Verify connector polarity independently with the supplier. B1 depends on the pack protection circuit. There is no redundant discrete cell protector or reverse-polarity stage. Do not attach a bare cell, bypass TS or connect an unidentified pack.

* R21 = 2490 Ω. ICHG = KISET / R21 = 890 / 2490 = 357 mA typical. Including the 797 to 975 AΩ data sheet range and 1% resistance, about 317 to 396 mA. Select a pack rated above the worst case. TMR is open for the default timer. ITERM is open for default 10% termination. Check timeout at actual capacity and load.
* CE and EN2 are low. R19 holds EN1 low at reset, selecting USB100. GPIO38 may select USB500 only after the source permits it. R20 terminates ILIM, which does not set the current in these USB modes. Avoid assuming a dedicated source just because VBUS is present. Validate USB suspend, input inrush and low-battery startup. A 100 mA input may require battery supplement during boot. No separate CC current advertisement detector is fitted.
* The NTC must be qualified against the BQ24074 TS thresholds over tolerances. For example, TI discusses approximately 0 to 50 °C for 103AT-2. A pack rated only to 45 °C would need a revised network or different pack. An unspecified 10 kΩ rating alone is insufficient. Test hot, cold, open and short conditions with a simulator before attaching any battery.
* First-order charger dissipation with a 5 V source, 3.2 V pack, 357 mA charging and 100 mA system at 4.4 V is (5−3.2) × 0.357 + (5−4.4) × 0.1 = 0.70 W. Confirm temperature rise and throttling in the final enclosure. Restrict playback during charging until thermal, noise and USB tests pass.
* TPS63001 uses the fixed 3.3 V feedback connection, a 2.2 µH inductor, 100 Ω and 100 nF VINA filter, and forced PWM. Check effective capacitor values after DC bias and ripple at minimum pack voltage. FB1 isolates AVDD at high frequency. Its nominal impedance at 100 MHz does not establish attenuation at the converter frequency. Check resonance, dropout across the bead and noise spectra under SD bursts. Consider a dedicated low-noise supply with sufficient headroom if this fails.
* R13/R14 scale 4.2 V to 1.40 V. VBAT = 3 × calibrated ADC voltage. The divider draws 14 µA at full charge. Average after settling and use a measured pack discharge curve with charging status, load compensation and hysteresis. The result is an estimate. Use a gauge if tighter accuracy is required. Software power-off is deep sleep because U3 stays enabled. Measure sleep drain and verify undervoltage behavior.

### Runtime planning

These are design scenarios, not measured component draws. Assume the radio stays off, 1500 mAh at 3.7 V, 85% usable energy, and 90% conversion efficiency. Delivered energy = 1.5 × 3.7 × 0.85 × 0.90 = 4.25 Wh, excluding other standing losses. Runtime = delivered energy / load power.

| Case | MCU + PSRAM | Card | OLED | Audio and other | Total at 3.3 V | Estimated time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Light | 65 mA | 10 mA | 5 mA | 15 mA | 0.314 W | 13.5 h |
| Planning | 100 mA | 25 mA | 10 mA | 25 mA | 0.528 W | 8.0 h |
| Heavy | 160 mA | 60 mA | 20 mA | 40 mA | 0.924 W | 4.6 h |

The heavy average is not a peak-current budget. Scope SD insertion and writes, decoder load, display startup and transient loads at low battery. Verify rail and pack protection margins before selecting the pack. At 357 mA the ideal 1.5 Ah constant-current quotient alone is 4.2 h. Taper and system load can extend this beyond the nominal five-hour timer. A timer and current review is required.

### Review sequence

1. Close the battery, NTC, timer, USB input, output impedance and pop-control decisions. Verify every land pattern and source all critical parts. Re-run ERC and DRC on any revision.
2. After review and separate build authorization, start with a current-limited supply and battery simulator. Verify ground isolation, rails, EN timing, BOOT recovery and USB in both orientations. Exercise charge states and temperature thresholds before connecting a pack.
3. Use 16 Ω and 32 Ω noninductive loads. Measure DC, startup and shutdown waveforms, 20 Hz to 20 kHz response, output impedance, A weighted and unweighted noise, THD+N and channel separation. Repeat with USB connected, OLED refresh and continuous card reads. Derive Zout from Rload × (Vopen/Vloaded − 1) using complex measurements where reactive effects matter.
4. Run the firmware acceptance tests. Only after these pass should a listener use sensitive IEMs.

### Primary references and availability links

* [Espressif module, pin table and land pattern](https://documentation.espressif.com/esp32-s3-mini-1_mini-1u_datasheet_en.pdf) · [S3 checklist](https://docs.espressif.com/projects/esp-hardware-design-guidelines/en/latest/esp32s3/schematic-checklist.html)
* [TAD5212, Tables 4-1 and 6-70, Figures 6-15 through 6-17 and package appendix](https://www.ti.com/lit/ds/symlink/tad5212.pdf) · [TAD5242](https://www.ti.com/lit/ds/symlink/tad5242.pdf) · [TAD5112](https://www.ti.com/lit/ds/symlink/tad5112.pdf)
* [PCM5102A](https://www.ti.com/lit/ds/symlink/pcm5102a.pdf) · [TPA6132A2](https://www.ti.com/lit/ds/symlink/tpa6132a2.pdf) · [MAX9850](https://www.analog.com/media/en/technical-documentation/data-sheets/max9850.pdf)
* [BQ24074, sections 9 and 10](https://www.ti.com/lit/ds/symlink/bq24074.pdf) · [TPS63001](https://www.ti.com/lit/ds/symlink/tps63001.pdf) · [Bourns inductor](https://www.bourns.com/docs/product-datasheets/srn4018.pdf) · [ESD](https://www.nexperia.com/product/PESD5V0X1BL)
* [Encoder](https://www.bourns.com/docs/product-datasheets/pec09.pdf) · [DAC ordering status](https://www.ti.com/product/TAD5212/part-details/TAD5212IRGER) · [DAC distributor](https://www.digikey.com/en/products/detail/texas-instruments/TAD5212IRGER/26251020) · [Socket](https://www.digikey.com/en/products/detail/hirose-electric-co-ltd/DM3AT-SF-PEJM5/2533565) · [Module](https://www.digikey.com/en/products/detail/espressif-systems/ESP32-S3-MINI-1-N4R2/22597234)

