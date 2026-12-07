# HydroKairos

HydroKairos is a React flood decision-support prototype for a synthetic Don Mueang scenario.

Run locally with Node.js 22 or newer and pnpm.

```sh
pnpm install
pnpm dev --host 127.0.0.1 --port 4173
```

To test the compiled UI and API together, run `pnpm build` and then `pnpm preview --host 127.0.0.1 --port 4174`. Both commands that serve the app register the Node forecast middleware. Static hosting of the build alone requires a separate forecast service.

## Forecast API

`GET /api/forecast` runs the default scenario. `POST /api/forecast` accepts partial scenario overrides as JSON. Fields are `rain` (mm/h), `dur` (hours), `canal` (m), and `drain`, `pump`, and `sens` (percent). The response returns six 16×16 depth grids in centimeters, hotspot and corridor depth series, synthetic telemetry with imputation flags, strategy comparisons, and derived impact indexes.

The model fits one Fourier-domain layer by least squares on finite-difference diffusion samples at startup. The rollout exchanges water with a five-node, fixed-weight drainage graph. It ranks candidate pump and gate settings with a weighted inundation and energy objective. Estimates for depth uncertainty, corridor exposure, economic impact, and canal/pump contributions all come from synthetic scenarios and illustrative assumptions.

Field deployment requires local LiDAR and network topology, HEC-RAS/SWMM training targets, live telemetry, and independent checks against SAR, street sensors, and field reports. The prototype has no trained U-FNO/GNN, RL policy, real alert delivery, or SCADA connection.
