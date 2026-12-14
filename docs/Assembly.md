# KIMO B1 | Two-board prototype review

**Hold fabrication and purchasing.** The two boards are routed and CAD checked. No physical assembly or operating tests have been performed. Open Main/Main.kicad_pro and Panel/Panel.kicad_pro separately in KiCad 10.0.8. Keep their libraries alongside them. Reference designators are local to each board.

![Stack concept](Stack.png)

## Assembly

Place the four-layer Main component side up. The two-layer Panel sits above it with buttons facing the user. Both share a nominal 60 × 96 mm envelope. Keep USB and microSD at the bottom. The upper notch clears the antenna and the right notch gives the Main volume wheel room. Keep conductive hardware, display ribbon, battery and metal enclosure clear of the antenna. Allow access for the jack, card ejection and plug barrels.

Use four insulating M2 spacers at the 2.2 mm holes. Trial fit 14 mm between facing surfaces, giving 17.2 mm across two nominal 1.6 mm boards before controls, battery, screen or case. Check tilt, tolerance, solder protrusion, wheel sweep and button travel with samples before freezing the enclosure. C23 and C24 are nominally 10.2 mm tall, leaving about 3.8 mm before tolerances. The generic 3D models do not establish clearance. Stack.png illustrates the assembly.

| Link | Main front posts | Panel rear sockets | Pin order from 1 |
| --- | --- | --- | --- |
| J4 | TSW-104-07-G-S | ESQ-104-12-G-S | GND, 3V3, SCL, SDA |
| J6 | TSW-104-07-G-S | ESQ-104-12-G-S | PREV, PLAY, NEXT, GND |
| J7 | TSW-102-07-G-S | ESQ-102-12-G-S | HOME, GND |

Fit sockets on the Panel back. Do not mirror or reverse the PCB artwork. Alignment.csv gives coordinates from the upper left in the common front view. Use a fixture for perpendicular soldering. With 2.54 mm post insulation and 11.05 mm socket height the nominal free gap is 0.41 mm. A 5.84 mm post enters 5.43 mm against a 3.68 to 6.35 mm mating range. Confirm exact variants, solder tails and worst-case engagement before purchase. Do not force the boards together or hot plug.

Panel J8 accepts a separate 3.3 V I²C OLED assembly. Target a 0.96 inch SSD1306 128 × 64 module with female mating contacts or a suitable matching harness. Pin 1 is at (26.19, 18.8) mm. Verify GND, 3V3, SCL, SDA order, pull-ups, voltage, address, height over C1 and socket tails, and glass position with an actual module. J8 is a male header. The display SKU, mounting hardware, knob and protected battery are open procurement items outside the board BOMs. SW1 through SW3 sit at x = 12, 30, 48 mm and y = 60 mm. SW4 is at (30, 78) mm. Switches pull low. Pull-ups stay on Main.

## Release checks

Generate fabrication and placement files separately from each reviewed project. Keep each job separate. Review plated slots and NPTH drills. Exclude mechanical holes from assembly placement. Check rotation and origin with the assembler. Confirm Panel two-layer 1.6 mm FR4 and routed internal corner radii. Main requires filled and copper-capped exposed-pad vias. See MainProcess.md for the proposed construction.

KiCad reports cover the individual projects. The cross-board check matches ten contacts by XY and net, plus four holes. Check continuity, power polarity and ground isolation from 3V3 before first power. Measure I²C rise time with the screen installed. Check all keys and unintended resets during screen refresh.

Read Electrical.md for the protected battery, charge temperature, USB limits and IEM compromises. Verify pack cutoffs, polarity and thermistor curve before battery use. Test heat rise inside the closed stack, noise with OLED active and charging, startup transients and low-frequency response on dummy loads. Firmware.md is an implementation plan. No audio format has passed sustained playback tests.

[Samtec sockets](https://suddendocs.samtec.com/catalog_english/esq_th.pdf) · [Samtec headers](https://suddendocs.samtec.com/catalog_english/tsw_th.pdf) · [Panasonic capacitor](https://industrial.panasonic.com/kr/products/pt/aluminum-cap-smd/models/EEEFK0J102P)
