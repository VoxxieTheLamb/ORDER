const TOURNAMENT_FORMATS = {
  SINGLE_ELIMINATION: 1,
  ROUND_ROBIN: 2
};

const TIEBREAK_POLICIES = {
  SEED_ORDER: 'seed-order',
  RANDOM: 'random',
  MANUAL: 'manual'
};

const DEFAULT_DATASET_PROFILES = [
  'random',
  'nearly-sorted',
  'reversed',
  'few-unique'
];

function createSeededRng(seed = 1337) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildDefaultDataset(profile, size, seed = 1337) {
  const rng = createSeededRng(seed);
  const base = Array.from({ length: size }, (_, i) => i + 1);
  
  if (profile === 'reversed') {
    return base.reverse();
  }
  
  if (profile === 'nearly-sorted') {
    const swaps = Math.max(1, Math.floor(size * 0.1));
    for (let s = 0; s < swaps; s++) {
      const i = Math.floor(rng() * size);
      const j = Math.floor(rng() * size);
      [base[i], base[j]] = [base[j], base[i]];
    }
    return base;
  }
  
  if (profile === 'few-unique') {
    const buckets = Math.max(2, Math.min(5, Math.floor(size / 4) || 2));
    const arr = Array.from({ length: size }, () => (Math.floor(rng() * buckets) + 1) * Math.floor(size / buckets));
    return arr;
  }
  
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }
  return base;
}

class Tournament {
  constructor(config = {}) {
    const format = Number(config.format) || TOURNAMENT_FORMATS.SINGLE_ELIMINATION;
    if (!Object.values(TOURNAMENT_FORMATS).includes(format)) {
      throw new Error('Unsupported tournament format: ' + format);
    }
    
    const tiebreakPolicy = config.tiebreakPolicy ?? TIEBREAK_POLICIES.SEED_ORDER;
    if (!Object.values(TIEBREAK_POLICIES).includes(tiebreakPolicy)) {
      throw new Error('Unsupported tiebreakPolicy: ' + tiebreakPolicy);
    }
    
    const barCount = Number(config.bars) || 64;
    if (!Number.isInteger(barCount) || barCount < 2) {
      throw new Error('barCount must be an integer >= 2.');
    }
    
    if (!Array.isArray(config.algorithms) || config.algorithms.length < 2) {
      throw new Error('At least two algorithms are required.');
    }
    
    const validSet = Array.isArray(config.validAlgorithms) ? new Set(config.validAlgorithms) : null;
    const seenAlgos = new Set();
    const cleanAlgorithms = [];
    
    for (const rawAlgo of config.algorithms) {
      if (typeof rawAlgo !== 'string' || !rawAlgo.trim()) {
        throw new Error('Algorithm identifiers must be non-empty strings.');
      }
      if (seenAlgos.has(rawAlgo)) {
        throw new Error('Duplicate algorithm in tournament configuration: "' + rawAlgo + '".');
      }
      if (validSet && !validSet.has(rawAlgo)) {
        throw new Error('Unknown algorithm: "' + rawAlgo + '".');
      }
      seenAlgos.add(rawAlgo);
      cleanAlgorithms.push(rawAlgo);
    }
    
    const rawDatasets = config.datasets === undefined
    ? DEFAULT_DATASET_PROFILES
    : config.datasets;
    
    if (!Array.isArray(rawDatasets) || rawDatasets.length === 0) {
      throw new Error('datasets must be a non-empty array of profile names or numeric arrays.');
    }
    
    const seed = Number.isFinite(Number(config.seed)) ? Number(config.seed) : 1337;
    const generator = typeof config.datasetGenerator === 'function'
    ? config.datasetGenerator
    : buildDefaultDataset;
    
    this.datasetSpecs = [];
    this.generatedDatasets = [];
    
    rawDatasets.forEach((entry, idx) => {
      if (typeof entry === 'string') {
        if (!entry.trim()) {
          throw new Error('Dataset profile name at index ' + idx + ' cannot be empty.');
        }
        const generated = generator(entry, barCount, seed + idx);
        if (!Array.isArray(generated) || generated.length !== barCount || generated.some((n) => typeof n !== 'number' || !Number.isFinite(n))) {
          throw new Error('Generated dataset for profile "' + entry + '" must be an array of ' + barCount + ' finite numbers.');
        }
        this.datasetSpecs.push(entry);
        this.generatedDatasets.push(Object.freeze([...generated]));
      } else if (Array.isArray(entry)) {
        if (entry.length === 0 || entry.some((n) => typeof n !== 'number' || !Number.isFinite(n))) {
          throw new Error('Custom dataset at index ' + idx + ' must be a non-empty array of finite numbers.');
        }
        this.datasetSpecs.push('custom-' + idx);
        this.generatedDatasets.push(Object.freeze([...entry]));
      } else {
        throw new Error('Invalid dataset entry at index ' + idx + ': expected a profile string or numeric array.');
      }
    });
    
    let maxRematches;
    if (config.maxRematches === undefined || config.maxRematches === null || config.maxRematches === '') {
      maxRematches = Math.max(0, this.generatedDatasets.length - 1);
    } else {
      const parsed = Number(config.maxRematches);
      if (!Number.isInteger(parsed) || parsed < 0) {
        throw new Error('maxRematches must be a non-negative integer.');
      }
      maxRematches = parsed;
    }
    
    this.id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    this.mode = config.mode === 'write' ? 'write' : 'read';
    this.name = config.name || 'Untitled Tournament';
    this.barCount = barCount;
    this.seed = seed;
    this.format = format;
    this.algorithms = cleanAlgorithms;
    this.delay = Number(config.delay) || 15;
    this.maxRematches = maxRematches;
    this.tiebreakPolicy = tiebreakPolicy;
    this.status = 'idle';
    this.currentRound = 0;
    this.matches = [];
    this.standings = {};
    
    this.algorithms.forEach((algo, seedIndex) => {
      this.standings[algo] = {
        algorithm: algo,
        seed: seedIndex + 1,
        played: 0,
        attempts: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        byes: 0,
        reads: 0,
        writes: 0,
        comparisons: 0
      };
    });
    
    this.buildBracket();
  }
  
  getMatchDataset(match) {
    if (!match || !this.matches.includes(match)) {
      throw new Error('Invalid match reference.');
    }
    const source = this.generatedDatasets[match.datasetIndex];
    return [...source];
  }
  
  createMatch(round, a, b) {
    const isBye = b === null;
    if (isBye && a && this.standings[a]) {
      this.standings[a].byes += 1;
    }
    return {
      round,
      a,
      b,
      winner: isBye ? a : null,
      isDraw: false,
      completed: isBye,
      awaitingTiebreak: false,
      rematchCount: 0,
      datasetIndex: 0,
      datasetProfile: this.datasetSpecs[0],
      metrics: {},
      history: []
    };
  }
  
  buildBracket() {
    this.matches = [];
    const list = [...this.algorithms];
    
    if (this.format === TOURNAMENT_FORMATS.ROUND_ROBIN) {
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          this.matches.push(this.createMatch(1, list[i], list[j]));
        }
      }
      return;
    }
    
    for (let i = 0; i < list.length; i += 2) {
      this.matches.push(this.createMatch(1, list[i], list[i + 1] ?? null));
    }
  }
  
  start() {
    if (this.status !== 'idle') {
      return this;
    }
    this.status = 'running';
    this.currentRound = 1;
    if (!this.getNextMatch()) {
      this.advanceOrFinish();
    }
    return this;
  }
  
  getNextMatch() {
    if (this.status !== 'running') return null;
    return this.matches.find((m) => !m.completed && !m.awaitingTiebreak) || null;
  }
  
  validateMetrics(metrics, label) {
    if (!metrics || typeof metrics !== 'object') {
      throw new Error('Missing metrics object for ' + label + '.');
    }
    const requiredKeys = ['reads', 'writes', 'comparisons'];
    const clean = {};
    for (const key of requiredKeys) {
      const val = metrics[key];
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) {
        throw new Error('Invalid "' + key + '" metric for ' + label + ': expected a non-negative finite number.');
      }
      clean[key] = val;
    }
    return clean;
  }
  
  resolveOutcome(metricsA, metricsB) {
    const primary = this.mode === 'write' ? 'writes' : 'reads';
    const secondary = this.mode === 'write' ? 'reads' : 'writes';
    const keys = [primary, secondary, 'comparisons'];
    
    for (const key of keys) {
      if (metricsA[key] < metricsB[key]) return 'a';
      if (metricsB[key] < metricsA[key]) return 'b';
    }
    
    return 'draw';
  }
  
  finalizeWinner(match, winnerAlgo) {
    const loserAlgo = winnerAlgo === match.a ? match.b : match.a;
    match.winner = winnerAlgo;
    match.isDraw = false;
    match.completed = true;
    match.awaitingTiebreak = false;
    
    this.standings[winnerAlgo].played += 1;
    this.standings[winnerAlgo].wins += 1;
    
    if (loserAlgo) {
      this.standings[loserAlgo].played += 1;
      this.standings[loserAlgo].losses += 1;
    }
  }
  
  resolveManualTiebreak(winnerAlgo) {
    if (this.status !== 'awaiting_tiebreak') {
      throw new Error('No match is currently awaiting a manual tiebreak.');
    }
    const match = this.matches.find((m) => m.awaitingTiebreak);
    if (!match) {
      throw new Error('Tiebreak match not found.');
    }
    if (winnerAlgo !== match.a && winnerAlgo !== match.b) {
      throw new Error('Tiebreak winner must be either "' + match.a + '" or "' + match.b + '".');
    }
    
    this.finalizeWinner(match, winnerAlgo);
    this.status = 'running';
    
    if (!this.getNextMatch()) {
      this.advanceOrFinish();
    }
    
    return match;
  }
  
  recordMatch(rawMetricsA, rawMetricsB) {
    if (this.status !== 'running') {
      throw new Error('Cannot record a match when tournament status is "' + this.status + '".');
    }
    
    const match = this.getNextMatch();
    if (!match) {
      throw new Error('No pending matches remaining in this tournament.');
    }
    
    const metricsA = this.validateMetrics(rawMetricsA, match.a);
    const metricsB = this.validateMetrics(rawMetricsB, match.b);
    const attempt = {
      attempt: match.rematchCount + 1,
      datasetIndex: match.datasetIndex,
      datasetProfile: match.datasetProfile,
      datasetSnapshot: [...this.generatedDatasets[match.datasetIndex]],
      a: match.a,
      b: match.b,
      metrics: { [match.a]: metricsA, [match.b]: metricsB }
    };
    match.history.push(attempt);
    match.metrics = attempt.metrics;
    this.standings[match.a].attempts += 1;
    this.standings[match.a].reads += metricsA.reads;
    this.standings[match.a].writes += metricsA.writes;
    this.standings[match.a].comparisons += metricsA.comparisons;
    this.standings[match.b].attempts += 1;
    this.standings[match.b].reads += metricsB.reads;
    this.standings[match.b].writes += metricsB.writes;
    this.standings[match.b].comparisons += metricsB.comparisons;
    const outcome = this.resolveOutcome(metricsA, metricsB);
    if (outcome === 'draw') {
      if (this.format === TOURNAMENT_FORMATS.SINGLE_ELIMINATION) {
        if (match.rematchCount < this.maxRematches) {
          const prevA = match.a;
          match.a = match.b;
          match.b = prevA;
          match.rematchCount += 1;
          match.datasetIndex = match.rematchCount % this.generatedDatasets.length;
          match.datasetProfile = this.datasetSpecs[match.datasetIndex];
          match.isDraw = false;
          match.completed = false;
          return match;
        }
        if (this.tiebreakPolicy === TIEBREAK_POLICIES.MANUAL) {
          match.awaitingTiebreak = true;
          this.status = 'awaiting_tiebreak';
          return match;
        }
        const tieWinner = this.tiebreakPolicy === TIEBREAK_POLICIES.RANDOM
        ? (Math.random() < 0.5 ? match.a : match.b)
        : (this.standings[match.a].seed <= this.standings[match.b].seed ? match.a : match.b);
        this.finalizeWinner(match, tieWinner);
      } else {
        match.winner = null;
        match.isDraw = true;
        match.completed = true;
        this.standings[match.a].played += 1;
        this.standings[match.a].draws += 1;
        this.standings[match.b].played += 1;
        this.standings[match.b].draws += 1;
      }
    } else {
      const winnerAlgo = outcome === 'a' ? match.a : match.b;
      this.finalizeWinner(match, winnerAlgo);
    }
    if (!this.getNextMatch()) {
      this.advanceOrFinish();
    }
    return match;
  }
  advanceOrFinish() {
    if (this.format === TOURNAMENT_FORMATS.ROUND_ROBIN) {
      this.status = 'completed';
      return;
    }
    const roundMatches = this.matches.filter((m) => m.round === this.currentRound);
    const winners = roundMatches.map((m) => m.winner).filter(Boolean);
    if (winners.length <= 1) {
      this.status = 'completed';
      return;
    }
    this.currentRound += 1;
    for (let i = 0; i < winners.length; i += 2) {
      this.matches.push(this.createMatch(this.currentRound, winners[i], winners[i + 1] ?? null));
    }
  }
  getLeaderboard() {
    const primary = this.mode === 'write' ? 'writes' : 'reads';
    const secondary = this.mode === 'write' ? 'reads' : 'writes';
    return Object.values(this.standings).sort((a, b) => {
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.draws !== a.draws) return b.draws - a.draws;
      if (a[primary] !== b[primary]) return a[primary] - b[primary];
      if (a[secondary] !== b[secondary]) return a[secondary] - b[secondary];
      if (a.comparisons !== b.comparisons) return a.comparisons - b.comparisons;
      return a.seed - b.seed;
    });
  }
}
window.TOURNAMENT_FORMATS = TOURNAMENT_FORMATS;
window.TIEBREAK_POLICIES = TIEBREAK_POLICIES;
window.Tournament = Tournament;