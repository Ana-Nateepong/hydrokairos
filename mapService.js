// Configurable Satellite & Basemap Tile Provider Registry
// Supports Esri World Imagery (no API key required), OpenStreetMap, Carto Dark, and Custom Providers.

export const TILE_PROVIDERS = {
  esriSatellite: {
    id: "esriSatellite",
    name: "Esri World Imagery (Satellite)",
    nameTh: "ภาพถ่ายดาวเทียม Esri World Imagery",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics",
    maxZoom: 19,
    requiresKey: false
  },
  osmStandard: {
    id: "osmStandard",
    name: "OpenStreetMap (GIS Street Fallback)",
    nameTh: "แผนที่ถนน OpenStreetMap (สำรอง)",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 19,
    requiresKey: false
  },
  cartoDark: {
    id: "cartoDark",
    name: "CartoDB Dark Matter (Night Ops)",
    nameTh: "แผนที่โหมดกลางคืน Carto Dark",
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
    maxZoom: 19,
    requiresKey: false
  },
  custom: {
    id: "custom",
    name: "Custom XYZ Tile Provider",
    nameTh: "ผู้ให้บริการแผนที่กำหนดเอง (Custom XYZ)",
    url: "",
    attribution: "Custom Tile Provider",
    maxZoom: 19,
    requiresKey: true
  }
};

export function resolveTileConfig({ providerId = "esriSatellite", customUrl = "", customApiKey = "" } = {}) {
  if (providerId === "custom" && customUrl.trim()) {
    const resolvedUrl = customApiKey.trim()
      ? customUrl.replace("{apiKey}", encodeURIComponent(customApiKey.trim()))
      : customUrl;
    return {
      ...TILE_PROVIDERS.custom,
      url: resolvedUrl
    };
  }
  return TILE_PROVIDERS[providerId] || TILE_PROVIDERS.esriSatellite;
}
