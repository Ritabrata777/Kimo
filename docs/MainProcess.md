## Board specification for the fabricator

| Parameter | Proposed construction |
| --- | --- |
| Profile | 60.00 × 96.00 mm, rectangular, use Edge.Cuts centreline. The job file includes the 0.10 mm outline stroke. |
| Stack and finish | Four layers, nominal 1.6 mm FR4, ENIG, green mask, white top legend. Reference JLC04161H-3313. Do not substitute dielectric thicknesses without recalculation. |
| Top to bottom, mm | Cu 0.035 / 3313 0.0994 / GND 0.0152 / core 1.265 / 3V3 0.0152 / 3313 0.0994 / Cu 0.035 |
| Fabrication minima | 0.15 mm copper clearance, 0.16 mm smallest routed trace, minimum 0.125 mm via annular ring rule. Confirm finished tolerances with CAM. |
| Via process | **Filled, planarized and copper capped (VIPPO)** for exposed-pad holes. These are intentional openings in component lands. Tenting alone is unacceptable. Quote the board with filled and capped vias. |
| Mechanical | Seven plated slots in the plated drill file. Separate nonplated file contains two USB alignment holes and four M2 clearances. Preserve G85 slot commands. Keep the antenna overhang unobstructed. |
| USB | 90 Ω differential target. Request field-solver confirmation against actual etch geometry and mask and review the breakout transitions before release. |

The 52 mm parallel section of the USB pair has 0.16 mm nominal trace width and 0.24 mm edge spacing. The preliminary impedance calculation uses a two-dimensional odd-mode electrostatic approximation using a rectangular cross-section. Differential impedance is twice the odd-mode impedance. At 10, 5 and 3 µm mesh spacing the estimates were 90.55, 91.00 and 91.15 Ω. With fixed centre spacing, 0.15 and 0.17 mm widths gave 94.31 and 88.16 Ω at 3 µm. These estimates exclude local discontinuities, nearby copper, etched sidewalls and material tolerances. The CAD stack uses an effective 17.9 µm mask per face for nominal total thickness. The simulation uses the supplier's separate coating dimensions. No TDR measurement or supplier approval is implied.
