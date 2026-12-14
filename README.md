# KIMO

A pocket music player built around the ESP32-S3, a microSD card and wired headphones. Two stacked boards keep the display and four playback buttons on a removable front panel. The volume wheel stays on the right edge of the main board.

**Revision B1 · Hardware prototype · KiCad 10.0.8**

![KIMO front panel, main board and side view with the proposed 14 mm gap](docs/Stack.png)

> **Fabrication hold**  
> B1 is a routed design for review. The screen, connector fit, protected battery and charging thermistor still need verification. Audio performance and sustained playback have not been tested on hardware.

## Explore the boards

| | Main board | Front panel |
| --- | --- | --- |
| Layout | [Four-layer PCB](Main/Main.kicad_pcb) | [Two-layer PCB](Panel/Panel.kicad_pcb) |
| Circuit | [Main schematic PDF](Main/Schematic.pdf) | [Panel schematic PDF](Panel/Schematic.pdf) |
| Placement | [Main assembly PDF](Main/Assembly.pdf) | [Panel assembly PDF](Panel/Assembly.pdf) |
| Parts | [Main BOM](Main/BOM.csv) | [Panel BOM](Panel/BOM.csv) |

| Main board | Front panel |
| :---: | :---: |
| ![KiCad render of the main electronics](Main/Board.png) | ![KiCad render of the display header and four buttons](Panel/Board.png) |

The renders show available KiCad models. The stack drawing illustrates the screen and controls. Use the assembly drawings and component dimensions for mechanical review.

## How it works

The **ESP32-S3-MINI-1-N4R2** reads music from microSD over SPI. The planned ESP-IDF player decodes FLAC or reads PCM from WAV files and sends stereo samples over I²S. The **TI TAD5212** combines a DAC and stereo headphone driver. Its two AC-coupled outputs feed the 3.5 mm TRS jack. The coupling capacitors affect bass response with low-impedance earphones. See the [electrical review](docs/Electrical.md) for calculations and component choices.

The front panel carries four active-low buttons and a 3.3 V I²C header for a 0.96-inch SSD1306 OLED. The intended controls are Previous, Play or Select, Next and Back or Home. The side encoder controls digital volume. The [firmware plan](docs/Firmware.md) covers buffering, playback targets and tests. The repository includes a [control helper](docs/controls.h) and [screen mockup](docs/OLED.svg). A flashable player application is still pending.

## Open in KiCad

1. Clone or download the entire repository. Keep the project libraries and library tables beside their respective project files.
2. Open [Main.kicad_pro](Main/Main.kicad_pro) and [Panel.kicad_pro](Panel/Panel.kicad_pro) separately in KiCad 10.0.8 with the standard libraries installed.
3. Review the [GPIO map](Main/GPIO.csv) and [connector coordinates](docs/Alignment.csv). Each board has its own reference designators.
4. After edits, run ERC on each schematic. Refill copper zones and run DRC with schematic parity enabled on each board. Compare the mating connectors again if either layout changes.

## Stack and power

Both boards fit a **60 × 96 mm** envelope. Four M2 spacers set a proposed 14 mm gap, giving 17.2 mm across the bare stack before the display, controls, battery and case. The main board carries the posts. The matching sockets go on the back of the panel.

| Link | Signals in pin order |
| --- | --- |
| J4 | GND, 3V3, SCL, SDA |
| J6 | Previous, Play, Next, GND |
| J7 | Home, GND |

USB-C supplies the BQ24074 charger and power path. The TPS63001 provides the 3.3 V rail. Use only a factory-protected single-cell pack with a verified connector, charge rating and compatible thermistor. Confirm polarity and temperature limits before connecting a battery.

Read the [assembly guide](docs/Assembly.md) and [main PCB fabrication requirements](docs/MainProcess.md) before ordering. The main board requires filled and copper-capped vias in exposed pads. Manufacturing exports are intentionally excluded until design review is complete.
