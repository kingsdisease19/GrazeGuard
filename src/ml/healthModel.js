// Lightweight health state classifier using simple features and softmax regression
// Classes: Healthy, Warning, Critical; features from heart rate, SpO2, temperature trends

function softmax(logits) {
  const maxLogit = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxLogit));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function extractFeatures(sample) {
  // sample: { heartRate, spO2, temperature, hrTrend, spo2Trend }
  const features = [];
  // bias
  features.push(1);
  // normalized vitals
  features.push((sample.heartRate - 80) / 50); // roughly [-1, +1]
  features.push((sample.spO2 - 95) / 10); // roughly [-1, +1]
  features.push((sample.temperature - 38.5) / 2); // roughly [-1, +1]
  // trends
  features.push(clamp(sample.hrTrend || 0, -1, 1));
  features.push(clamp(sample.spo2Trend || 0, -1, 1));
  return features;
}

export class HealthClassifier {
  constructor(classLabels = ['Healthy', 'Warning', 'Critical']) {
    this.classLabels = classLabels.slice();
    this.weights = Array.from({ length: this.classLabels.length }, () => Array(1 + 5).fill(0));
    this.learningRate = 0.1;
  }

  predictProba(sample) {
    const x = extractFeatures(sample);
    const logits = this.weights.map((w) => {
      let s = 0;
      for (let i = 0; i < w.length; i++) s += w[i] * x[i];
      return s;
    });
    return softmax(logits);
  }

  predict(sample) {
    const probs = this.predictProba(sample);
    let bestIdx = 0;
    for (let i = 1; i < probs.length; i++) if (probs[i] > probs[bestIdx]) bestIdx = i;
    return { label: this.classLabels[bestIdx], confidence: probs[bestIdx], probs };
  }

  train(dataset, epochs = 100) {
    // dataset items: { sample, labelIndex }
    for (let epoch = 0; epoch < epochs; epoch++) {
      for (const { sample, labelIndex } of dataset) {
        const x = extractFeatures(sample);
        const logits = this.weights.map((w) => {
          let s = 0;
          for (let i = 0; i < w.length; i++) s += w[i] * x[i];
          return s;
        });
        const probs = softmax(logits);
        for (let c = 0; c < this.classLabels.length; c++) {
          const error = probs[c] - (c === labelIndex ? 1 : 0);
          for (let i = 0; i < this.weights[c].length; i++) {
            this.weights[c][i] -= this.learningRate * error * x[i];
          }
        }
      }
    }
  }

  onlineLearn(sample, correctLabelIndex, epochs = 1) {
    for (let e = 0; e < epochs; e++) {
      const x = extractFeatures(sample);
      const logits = this.weights.map((w) => {
        let s = 0;
        for (let i = 0; i < w.length; i++) s += w[i] * x[i];
        return s;
      });
      const probs = softmax(logits);
      for (let c = 0; c < this.classLabels.length; c++) {
        const error = probs[c] - (c === correctLabelIndex ? 1 : 0);
        for (let i = 0; i < this.weights[c].length; i++) {
          this.weights[c][i] -= this.learningRate * error * x[i];
        }
      }
    }
  }
}

export function createSeedHealthModel() {
  const model = new HealthClassifier();
  const seed = [];
  // Healthy examples
  for (let i = 0; i < 30; i++) {
    seed.push({ sample: { heartRate: 70 + Math.random() * 20, spO2: 96 + Math.random() * 3, temperature: 38.3 + Math.random() * 0.5, hrTrend: 0, spo2Trend: 0 }, labelIndex: 0 });
  }
  // Warning examples (elevated HR, low-ish SpO2)
  for (let i = 0; i < 30; i++) {
    seed.push({ sample: { heartRate: 100 + Math.random() * 20, spO2: 92 + Math.random() * 3, temperature: 38.8 + Math.random() * 0.7, hrTrend: 0.3, spo2Trend: -0.3 }, labelIndex: 1 });
  }
  // Critical examples (very high HR or very low SpO2 or high temp)
  for (let i = 0; i < 30; i++) {
    seed.push({ sample: { heartRate: 120 + Math.random() * 20, spO2: 85 + Math.random() * 4, temperature: 39.6 + Math.random() * 1.0, hrTrend: 0.6, spo2Trend: -0.6 }, labelIndex: 2 });
  }
  model.train(seed, 80);
  return model;
}

