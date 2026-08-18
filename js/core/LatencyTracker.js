import { THRESHOLDS } from '../config/constants.js';

export class LatencyTracker {
  constructor() {
    this.lastTime = null;
    this.sessionTotalLatency = 0;
    this.sessionLatencyCount = 0;
    this.sessionTransitions = {};
  }

  reset() {
    this.lastTime = null;
    this.sessionTotalLatency = 0;
    this.sessionLatencyCount = 0;
    this.sessionTransitions = {};
  }

  recordKeystroke(lastChar, targetChar) {
    const now = performance.now();
    let flightTime = 0;

    if (this.lastTime !== null) {
      flightTime = Math.round(now - this.lastTime);
      if (flightTime < THRESHOLDS.MAX_FLIGHT_TIME_OUTLIER) {
        this.sessionTotalLatency += flightTime;
        this.sessionLatencyCount++;

        if (lastChar !== null && targetChar !== null) {
          const pair = `${lastChar.toLowerCase()}→${targetChar.toLowerCase()}`;
          if (!this.sessionTransitions[pair]) {
            this.sessionTransitions[pair] = { totalMs: 0, count: 0 };
          }
          this.sessionTransitions[pair].totalMs += flightTime;
          this.sessionTransitions[pair].count++;
        }
      }
    }

    this.lastTime = now;
    return flightTime;
  }

  getAvgLatency() {
    return this.sessionLatencyCount > 0
      ? Math.round(this.sessionTotalLatency / this.sessionLatencyCount)
      : 0;
  }
}
