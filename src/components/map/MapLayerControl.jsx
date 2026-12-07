import React from "react";
import { Layers } from "lucide-react";
import { useApp } from "../../context/AppContext";
import { useMapLayers } from "../../hooks/useMapLayers";

export function MapLayerControl() {
  const { L } = useApp();
  const { mapLayers, toggleMapLayer, setAllMapLayers, layerDefinitions, activeLayerCount } = useMapLayers();

  return (
    <details className="layers">
      <summary>
        <Layers size={15} />
        <span>{L("Layers", "ชั้นข้อมูล")}</span>
        <span className="layer-count">{activeLayerCount}/{layerDefinitions.length}</span>
      </summary>
      <div className="layer-menu">
        <div className="layer-menu-actions">
          <button type="button" className="text-button" onClick={() => setAllMapLayers(true)}>
            {L("Show all", "แสดงทั้งหมด")}
          </button>
          <button type="button" className="text-button" onClick={() => setAllMapLayers(false)}>
            {L("Clear", "ซ่อนทั้งหมด")}
          </button>
        </div>
        {layerDefinitions.map(layer => (
          <label key={layer.id}>
            <input
              type="checkbox"
              checked={!!mapLayers[layer.id]}
              onChange={() => toggleMapLayer(layer.id)}
            />
            <span>{L(layer.en, layer.th)}</span>
          </label>
        ))}
      </div>
    </details>
  );
}
