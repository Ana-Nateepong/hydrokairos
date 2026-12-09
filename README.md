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

The model fits one Fourier-domain layer by least squares on finite-difference diffusion samples at startup. The rollout couples the surface to a five-node graph whose edge weights are fitted on synthetic flows. A trained contextual bandit estimates pump and gate action costs from similar simulated storms. The forecast checks its proposal against the current strategy and includes all five rollout costs for comparison. Estimates for depth uncertainty, corridor exposure, economic impact, and canal/pump contributions all come from synthetic scenarios and illustrative assumptions.

Field deployment requires local LiDAR and network topology, HEC-RAS/SWMM training targets, live telemetry, and independent checks against SAR, street sensors, and field reports. The demo uses a single learned spectral layer, learned edge message passing, and a one-decision offline policy. Field alert delivery and SCADA control are outside the prototype.

## AI Simulation

Select **Open AI Simulation** from Overview or open **AI & Prediction > AI Simulation** in the sidebar. Set rainfall, canal level, and sensor availability, then select **Run simulation**. Follow the processing stages as they run, then inspect estimated sensor readings, the coupled surface and drainage forecast, pump and gate strategy scoring, and preview alerts. The walkthrough runs the synthetic forecast engine locally in the browser.



## Train and check the synthetic models

Run `node training/train-models.mjs` from the project directory. The script deterministically regenerates the shipped graph weights and control examples in `trained-models.mjs` and reports results on a separate synthetic test split. The graph fit uses 256 examples per edge. The policy uses full simulated action costs from 320 storms and compares predictions against exhaustive rollout scores on 80 held-out storms. This assesses synthetic performance only.
