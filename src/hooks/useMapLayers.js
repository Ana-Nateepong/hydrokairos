import { useApp } from "../context/AppContext";
import { MAP_LAYER_DEFINITIONS } from "../data/mockFloodMap";

export function useMapLayers() {
  const { mapMode, setMapMode, mapLayers, toggleMapLayer, setAllMapLayers } = useApp();

  const activeLayerCount = Object.values(mapLayers).filter(Boolean).length;

  return {
    mapMode,
    setMapMode,
    mapLayers,
    toggleMapLayer,
    setAllMapLayers,
    layerDefinitions: MAP_LAYER_DEFINITIONS,
    activeLayerCount
  };
}
