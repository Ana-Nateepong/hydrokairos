import { defaults, forecast, validate } from "./forecast-engine.mjs";

async function forecastApi(req, res, next) {
  const route = req.url?.split("?")[0];
  if (route !== "/api/forecast") return next();
  res.setHeader("Content-Type","application/json");
  res.setHeader("Cache-Control","no-store");
  const reply = (status, payload) => { res.statusCode = status; res.end(JSON.stringify(payload)); };
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow","GET, POST");
    return reply(405,{error:"Use GET or POST"});
  }
  try {
    let input = defaults;
    if (req.method === "POST") {
      let body = "";
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 4096) return reply(413,{error:"Scenario exceeds 4 KB"});
      }
      input = validate(JSON.parse(body));
    }
    return reply(200,forecast(input));
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError || error instanceof RangeError) return reply(400,{error:error.message});
    console.error(error);
    return reply(500,{error:"Forecast computation failed"});
  }
}

const install = server => { server.middlewares.use(forecastApi); };
export default {plugins:[{name:"hydrokairos-forecast",configureServer:install,configurePreviewServer:install}]};
