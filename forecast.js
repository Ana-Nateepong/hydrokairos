import { defaults, forecast, validate } from "../forecast-engine.mjs";

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Use GET or POST" });
  }

  let scenario = defaults;
  if (req.method === "POST") {
    try {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
      scenario = validate(body);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

  try {
    return res.status(200).json(forecast(scenario));
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Forecast computation failed" });
  }
}