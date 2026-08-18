export class MetricEngine {
  static calculate(totalKeys, correctKeys, charStates, currentIndex, startTime) {
    if (!startTime) return { gross: 0, net: 0, accuracy: 100, uncorrectedErrors: 0 };

    const elapsedMinutes = (performance.now() - startTime) / 60000;
    if (elapsedMinutes <= 0) return { gross: 0, net: 0, accuracy: 100, uncorrectedErrors: 0 };

    const gross = Math.round((totalKeys / 5) / elapsedMinutes);

    let uncorrectedErrors = 0;
    for (let i = 0; i < currentIndex; i++) {
      if (charStates[i] === 'incorrect') uncorrectedErrors++;
    }

    const net = Math.max(0, Math.round(((totalKeys / 5) - uncorrectedErrors) / elapsedMinutes));
    const accuracy = totalKeys > 0 ? Math.max(0, Math.round((correctKeys / totalKeys) * 100)) : 100;

    return { gross, net, accuracy, uncorrectedErrors };
  }
}
