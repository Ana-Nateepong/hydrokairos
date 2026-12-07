import React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { FORECAST_STEPS } from "../../data/mockFloodMap";

export function MapTimeline() {
  const { L, forecastStep, setForecastStep, isPlaying, setIsPlaying } = useApp();

  return (
    <div className="map-time" role="group" aria-label={L("Forecast timeline", "ช่วงเวลาพยากรณ์")}>
      <div className="timeline-heading">
        <div>
          <h3>{L("Pre-Flood Horizon Timeline", "ไทม์ไลน์พยากรณ์ล่วงหน้า (30 นาที – 3 ชม.)")}</h3>
          <small className="mut">
            {forecastStep === 0
              ? L("Current baseline estimate (Now)", "สถานะจำลองปัจจุบัน (ตอนนี้)")
              : L(`Simulated forecast +${FORECAST_STEPS[forecastStep]} minutes ahead`, `พยากรณ์ล่วงหน้า +${FORECAST_STEPS[forecastStep]} นาที (จำลอง)`)}
          </small>
        </div>
        <div className="playback">
          <button
            type="button"
            className="b icon-button"
            aria-label={L("Reset timeline", "รีเซ็ตเวลา")}
            title={L("Reset timeline", "รีเซ็ตเวลา")}
            onClick={() => {
              setForecastStep(0);
              setIsPlaying(false);
            }}
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            className="b play"
            onClick={() => setIsPlaying(!isPlaying)}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} />}
            <span>{isPlaying ? L("Pause", "หยุด") : L("Play", "เล่น")}</span>
          </button>
        </div>
      </div>

      <div className="time-steps">
        {FORECAST_STEPS.map((minutes, idx) => (
          <button
            key={minutes}
            type="button"
            className="b"
            aria-label={minutes ? `+${minutes} ${L("minutes", "นาที")}` : L("Now", "ตอนนี้")}
            aria-pressed={forecastStep === idx}
            onClick={() => {
              setForecastStep(idx);
              setIsPlaying(false);
            }}
          >
            {minutes ? `+${minutes}m` : L("Now", "ตอนนี้")}
          </button>
        ))}
      </div>
    </div>
  );
}
