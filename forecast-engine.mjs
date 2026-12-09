import { drainageEdges, drainageMessage, inferControlAction, strategyCost } from "./flood-models.mjs";

export const times = [0, 30, 60, 90, 120, 180];
export const size = 16;
const count = size ** 2;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
export const defaults = {rain:60, dur:3, canal:2.4, drain:70, pump:80, sens:90};
const limits = {rain:[10,120], dur:[1,6], canal:[1,4], drain:[30,100], pump:[0,100], sens:[30,100]};
const labels = ["Soi Chert Wudthakat", "Songprapha Rd", "Don Mueang Airport Rd", "Prem Prachakon Bend", "Wat Don Mueang School"];
const locations = [[210,150],[420,110],[320,250],[520,215],[120,270]];


export function validate(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new TypeError("Send a scenario object");
  const scenario = {...defaults};
  for (const [key,[min,max]] of Object.entries(limits)) {
    if (input[key] === undefined) continue;
    if (!Number.isFinite(input[key]) || input[key] < min || input[key] > max) throw new RangeError(`${key} must be between ${min} and ${max}`);
    scenario[key] = input[key];
  }
  return scenario;
}

const basis = Array.from({length:size}, (_, k) => Array.from({length:size}, (_, x) => {
  const angle = 2 * Math.PI * k * x / size;
  return [Math.cos(angle), Math.sin(angle)];
}));

function fft(real, imag = new Float64Array(count), inverse = false) {
  const axis = (r, j, stride, crossStride) => {
    const outR = new Float64Array(count), outJ = new Float64Array(count);
    for (let row = 0; row < size; row++) for (let k = 0; k < size; k++) {
      let a = 0, b = 0;
      for (let x = 0; x < size; x++) {
        const from = row * crossStride + x * stride;
        const [cos, sin] = basis[k][x];
        const s = inverse ? sin : -sin;
        a += r[from] * cos - j[from] * s;
        b += r[from] * s + j[from] * cos;
      }
      outR[row * crossStride + k * stride] = inverse ? a / size : a;
      outJ[row * crossStride + k * stride] = inverse ? b / size : b;
    }
    return [outR, outJ];
  };
  return axis(...axis(real, imag, 1, size), size, 1);
}

// Generate paired fields with a periodic finite-difference diffusion solver.
// Fit one real spectral weight per mode by least squares on the paired fields.
function trainSpectralLayer() {
  const numer = new Float64Array(count), denom = new Float64Array(count);
  let seed = 92351;
  for (let sample = 0; sample < 24; sample++) {
    const initial = Float64Array.from({length:count}, () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    });
    let field = initial;
    for (let step = 0; step < 3; step++) field = field.map((v,i) => {
      const x = i % size, y = Math.floor(i / size);
      return .64 * v + .09 * (field[y * size + (x + 1) % size] + field[y * size + (x + size - 1) % size] + field[((y+1)%size)*size+x] + field[((y+size-1)%size)*size+x]);
    });
    const [xr, xi] = fft(initial), [yr, yi] = fft(field);
    for (let i = 0; i < count; i++) {
      numer[i] += xr[i] * yr[i] + xi[i] * yi[i];
      denom[i] += xr[i] ** 2 + xi[i] ** 2;
    }
  }
  return numer.map((value,i) => value / Math.max(denom[i], 1e-9));
}

const weights = trainSpectralLayer();
function surfaceStep(field) {
  const [r, j] = fft(field);
  return fft(r.map((v,i) => v * weights[i]), j.map((v,i) => v * weights[i]), true)[0].map(v => Math.max(0, v));
}

const nodeIndex = locations.map(([x,y]) => clamp(Math.floor(y / 360 * size),0,size-1) * size + clamp(Math.floor(x / 640 * size),0,size-1));
const basin = Array.from({length:count}, (_,i) => {
  const x = (i % size + .5) * 640 / size, y = (Math.floor(i / size) + .5) * 360 / size;
  return locations.reduce((sum,[px,py],k) => sum + [1,.95,.8,1.25,.58][k] * Math.exp(-((x-px)**2 + (y-py)**2) / 4100), 0);
});

function rollout(p, action, drainageWeights) {
  const graph = labels.map((_,i) => p.canal * (1.8 + .35 * i));
  let surface = Float64Array.from(basin, v => v * (2 + p.canal));
  const frames = [];
  const graphFrames = [];
  let energy = 0, burden = 0;
  for (let step = 0; step <= 6; step++) {
    if (step) {
      const rainFactor = Math.max(0, 1 - Math.abs(step - Math.min(3,p.dur)) / (p.dur + 1));
      // One round of drainage-network message passing, followed by surface exchange.
      const transfer = graph.map(() => 0);
      for (const [edgeIndex, [a,b]] of drainageEdges.entries()) {
        const flow = drainageMessage(edgeIndex, graph[a] - graph[b], drainageWeights);
        transfer[a] -= flow;
        transfer[b] += flow;
      }
      surface = surfaceStep(surface);
      for (let i = 0; i < graph.length; i++) {
        const cell = nodeIndex[i];
        const exchange = .16 * (surface[cell] - graph[i]);
        surface[cell] -= exchange;
        const pump = action.pump * p.pump / 100 * (i === 3 ? 5 : 2);
        const gate = action.gate * (i === 3 || i === 1 ? 3 : .6);
        graph[i] = Math.max(0, graph[i] + transfer[i] + exchange + p.canal * .9 - pump - gate);
      }
      surface = surface.map((v,i) => Math.max(0, v * (1 - p.drain / 400) + basin[i] * rainFactor * p.rain * .38 + basin[i] * Math.max(0, p.canal - 1.5) * 1.3 + .8 * graph[3] * basin[i]));
      energy += action.pump * p.pump / 100 * 35;
      burden += surface.reduce((total,v) => total + Math.max(0,v - 10) * .5, 0);
    }
    if (times.includes(step * 30)) {
      frames.push(Array.from(surface,v => +v.toFixed(1)));
      graphFrames.push(graph.map(value => +value.toFixed(1)));
    }
  }
  return {frames, graphFrames, energy:Math.round(energy), burden:Math.round(burden), peak:Math.round(Math.max(...frames.flat()))};
}

const routes = [
  {name:"Songprapha Road", nodes:[0,1,3]},
  {name:"Airport Road corridor", nodes:[0,2,4]}
];

export function* forecastStages(p, { drainageWeights, controlExamples } = {}) {
  const storm = p;
  const missing = Math.round(18 * (100-p.sens)/100);
  const samples = Array.from({length:18}, (_, i) => ({
    id:`DM-S${String(i+1).padStart(2,"0")}`,
    observed:(i * 7) % 18 < missing ? null : +(p.canal + Math.sin(i) * .16).toFixed(2)
  }));
  const telemetry = samples.map((sample,i) => {
    if (sample.observed !== null) return {...sample, canal:sample.observed};
    const nearby = samples.map((other,j) => ({...other,distance:Math.min(Math.abs(i-j),18-Math.abs(i-j))}))
      .filter(other => other.observed !== null).sort((a,b) => a.distance-b.distance).slice(0,3);
    const weight = nearby.reduce((sum,other) => sum + 1/other.distance,0);
    const canal = nearby.reduce((sum,other) => sum + other.observed/other.distance,0)/weight;
    return {...sample, canal:+canal.toFixed(2)};
  });
  p = {...p, canal:telemetry.reduce((sum,sample) => sum + sample.canal,0) / telemetry.length};
  yield {telemetry, imputedSensors:missing, canal:p.canal};

  const actions = [
    {name:"No intervention",pump:0,gate:0},
    {name:"Current strategy",pump:.5,gate:.4},
    {name:"Early pumping",pump:1,gate:.4},
    {name:"Early gate opening",pump:.5,gate:.8},
    {name:"Combined response",pump:1,gate:.8}
  ];
  const current = actions[1];
  const baseline = {...current,...rollout(p,current,drainageWeights)};
  const hotspots = labels.map((name,i) => ({
    id:`H${i+1}`, name, cell:nodeIndex[i],
    depths:baseline.frames.map(frame => frame[nodeIndex[i]]),
    loss:Math.round(Math.max(0, Math.max(...baseline.frames.map(frame => frame[nodeIndex[i]])) - 10) * 250)
  }));
  yield {size,times,frames:baseline.frames,graphFrames:baseline.graphFrames,peak:baseline.peak,hotspots};

  const policyIndex = inferControlAction(storm, controlExamples);
  const candidates = actions.map(action => action === current ? baseline : {...action,...rollout(p,action,drainageWeights)});
  const bestSimulated = [...candidates].sort((a,b) => strategyCost(a) - strategyCost(b))[0];

  const policyChoice = policyIndex === null ? bestSimulated : candidates[policyIndex];
  const heldCurrent = strategyCost(policyChoice) > strategyCost(baseline);
  const recommendation = heldCurrent ? baseline : policyChoice;
  const policy = { proposal:policyChoice.name, bestSimulated:bestSimulated.name, heldCurrent };
  const scenarios = candidates.map(({name,pump,gate,energy,burden,peak}) => ({name,pump,gate,energy,burden,peak}));
  yield {scenarios,policy,recommended:recommendation.name};

  const uncertainty = +(4 + (100 - p.sens) * .14).toFixed(1);
  const canalEffect = Math.max(0, baseline.burden - rollout({...p,canal:1.5},baseline,drainageWeights).burden);
  const pumpEffect = Math.max(0, baseline.burden - rollout({...p,pump:100},baseline,drainageWeights).burden);
  const total = canalEffect + pumpEffect;
  return {
    mode:"synthetic", model:"Learned spectral surface operator + learned drainage graph", size, times, frames:baseline.frames, graphFrames:baseline.graphFrames,
    hotspots, uncertainty, imputedSensors:missing, telemetry,
    routes:routes.map(route => ({name:route.name, depths:times.map((_,i) => Math.max(...route.nodes.map(n => hotspots[n].depths[i])))})),
    drivers:total ? {canal:Math.round(100 * canalEffect / total), pump:100 - Math.round(100 * canalEffect / total)} : null,
    scenarios, policy,
    recommended:recommendation.name
  };
}


export function forecast(p, modelOptions) {
  const stages = forecastStages(p, modelOptions);
  let step = stages.next();
  while (!step.done) step = stages.next();
  return step.value;
}




