// Lightweight intent classifier with bag-of-words features and softmax regression
// No external dependencies; suitable for in-browser training and inference

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9#\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function softmax(logits) {
  const maxLogit = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxLogit));
  const sum = exps.reduce((a, b) => a + b, 0);
  return exps.map((v) => v / sum);
}

export class IntentClassifier {
  constructor(classLabels) {
    this.classLabels = classLabels.slice();
    this.labelToIndex = new Map(this.classLabels.map((c, i) => [c, i]));
    this.vocab = new Map();
    this.weights = []; // shape: [numClasses][vocabSize + 1] (bias)
    this.learningRate = 0.1;
    this.trained = false;
  }

  buildVocab(dataset) {
    for (const item of dataset) {
      for (const token of tokenize(item.text)) {
        if (!this.vocab.has(token)) {
          this.vocab.set(token, this.vocab.size);
        }
      }
    }
    const vocabSize = this.vocab.size + 1; // +1 bias term handled explicitly in feature vector
    this.weights = Array.from({ length: this.classLabels.length }, () =>
      Array(vocabSize + 1).fill(0)
    );
  }

  vectorize(text) {
    const vec = new Array(this.vocab.size + 1 + 1).fill(0);
    // index 0 reserved for bias = 1
    vec[0] = 1;
    for (const token of tokenize(text)) {
      const idx = this.vocab.get(token);
      if (idx !== undefined) {
        vec[idx + 1] += 1;
      }
    }
    return vec;
  }

  predictProba(text) {
    if (this.weights.length === 0) return null;
    const x = this.vectorize(text);
    const logits = this.weights.map((w) => {
      let s = 0;
      for (let i = 0; i < w.length; i++) s += w[i] * x[i];
      return s;
    });
    return softmax(logits);
  }

  predict(text) {
    const probs = this.predictProba(text) || this.classLabels.map(() => 1 / this.classLabels.length);
    let bestIdx = 0;
    for (let i = 1; i < probs.length; i++) if (probs[i] > probs[bestIdx]) bestIdx = i;
    return { label: this.classLabels[bestIdx], confidence: probs[bestIdx], probs };
  }

  train(dataset, epochs = 50) {
    if (this.vocab.size === 0) this.buildVocab(dataset);
    const examples = dataset.map((d) => ({ x: this.vectorize(d.text), y: this.labelToIndex.get(d.label) }));
    for (let epoch = 0; epoch < epochs; epoch++) {
      for (const { x, y } of examples) {
        // forward
        const logits = this.weights.map((w) => {
          let s = 0;
          for (let i = 0; i < w.length; i++) s += w[i] * x[i];
          return s;
        });
        const probs = softmax(logits);
        // gradient and update (cross-entropy)
        for (let c = 0; c < this.classLabels.length; c++) {
          const error = probs[c] - (c === y ? 1 : 0);
          for (let i = 0; i < this.weights[c].length; i++) {
            this.weights[c][i] -= this.learningRate * error * x[i];
          }
        }
      }
    }
    this.trained = true;
  }

  onlineLearn(text, label, epochs = 1) {
    const idx = this.labelToIndex.get(label);
    if (idx === undefined) return;
    // Expand vocab if new tokens seen
    let newTokens = 0;
    for (const token of tokenize(text)) {
      if (!this.vocab.has(token)) {
        this.vocab.set(token, this.vocab.size);
        newTokens++;
      }
    }
    if (newTokens > 0) {
      // expand weights for new vocab terms
      for (let c = 0; c < this.weights.length; c++) {
        for (let k = 0; k < newTokens; k++) this.weights[c].splice(this.weights[c].length - 1, 0, 0);
      }
    }
    for (let e = 0; e < epochs; e++) {
      const x = this.vectorize(text);
      const logits = this.weights.map((w) => {
        let s = 0;
        for (let i = 0; i < w.length; i++) s += w[i] * x[i];
        return s;
      });
      const probs = softmax(logits);
      for (let c = 0; c < this.classLabels.length; c++) {
        const error = probs[c] - (c === idx ? 1 : 0);
        for (let i = 0; i < this.weights[c].length; i++) {
          this.weights[c][i] -= this.learningRate * error * x[i];
        }
      }
    }
  }
}

export function createDefaultIntentModel() {
  const labels = ['greet', 'status', 'health_check', 'analyze_animal', 'model_status', 'feedback', 'fallback'];
  const model = new IntentClassifier(labels);
  const seed = [
    { text: 'hello', label: 'greet' },
    { text: 'hi', label: 'greet' },
    { text: 'hey', label: 'greet' },
    { text: 'good morning', label: 'greet' },
    { text: 'live data status', label: 'status' },
    { text: 'current status', label: 'status' },
    { text: 'status', label: 'status' },
    { text: 'health check', label: 'health_check' },
    { text: 'check all', label: 'health_check' },
    { text: 'analyze cow #1', label: 'analyze_animal' },
    { text: 'check cow #2', label: 'analyze_animal' },
    { text: 'livestock 3', label: 'analyze_animal' },
    { text: 'model accuracy', label: 'model_status' },
    { text: 'learning status', label: 'model_status' },
    { text: 'ai model', label: 'model_status' },
    { text: 'prediction was correct', label: 'feedback' },
    { text: 'prediction was wrong', label: 'feedback' },
    { text: 'was correct', label: 'feedback' },
    { text: 'was wrong', label: 'feedback' },
    { text: 'what can you do', label: 'fallback' },
    { text: 'help', label: 'fallback' }
  ];
  model.train(seed, 80);
  return model;
}

