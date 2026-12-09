import { graphWeights, policyExamples } from "./trained-models.mjs";

export const drainageEdges = [[0,1],[0,3],[0,4],[1,2],[1,3],[2,3],[3,4]];

export function edgeFeatures(head) {
  return [head, head * Math.min(Math.abs(head), 24) / 24];
}

export function drainageMessage(edgeIndex, head, weights = graphWeights) {
  const [linear, nonlinear] = weights[edgeIndex];
  const [x, y] = edgeFeatures(head);
  const flow = linear * x + nonlinear * y;
  return Math.sign(head) * Math.min(Math.abs(head) * 0.2, Math.max(0, Math.sign(head) * flow));
}

export function stormFeatures({ rain, dur, canal, drain, pump }) {
  return [(rain - 10) / 110, (dur - 1) / 5, (canal - 1) / 3, (drain - 30) / 70, pump / 100];
}

export const strategyCost = strategy => strategy.burden + 2 * strategy.energy;

// Offline contextual bandit. Infer the expected cost of each action from nearby
// simulated storms. The current run's rollout costs are not inputs to inference.
export function inferControlAction(storm, examples = policyExamples) {
  const target = stormFeatures(storm);
  const neighbors = examples.map(([features, costs]) => ({
    costs,
    distance: features.reduce((total, value, index) => total + (value - target[index]) ** 2, 0)
  })).sort((a, b) => a.distance - b.distance).slice(0, 9);
  if (!neighbors.length) return null;

  const predictions = neighbors[0].costs.map((_, action) => neighbors.reduce(
    (total, neighbor) => total + neighbor.costs[action] / (0.025 + neighbor.distance), 0
  ));
  return predictions.indexOf(Math.min(...predictions));
}

