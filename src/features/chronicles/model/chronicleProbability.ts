/**
 * Calcula a probabilidade exata (0–100%) de obter pelo menos `difficulty`
 * sucessos em `totalDice` dados d10 seguindo a regra oficial de Vampiro V5:
 * - 1–5: 0 sucessos (p = 0.5)
 * - 6–9: 1 sucesso (p = 0.4)
 * - 10:  1 sucesso base + cada par de 10 adiciona +2 sucessos extras (p = 0.1)
 */
export function calculateExactV5Chance(totalDice: number, difficulty: number): number {
  if (difficulty <= 0) return 100;
  if (totalDice <= 0) return 0;

  const n = Math.floor(totalDice);
  let dp: Float64Array[] = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));
  dp[0][0] = 1;

  for (let i = 0; i < n; i++) {
    const next: Float64Array[] = Array.from({ length: n + 1 }, () => new Float64Array(n + 1));
    for (let k = 0; k <= i; k++) {
      for (let t = 0; t <= i - k; t++) {
        const p = dp[k][t];
        if (!p) continue;
        next[k][t] += p * 0.5;
        next[k + 1][t] += p * 0.4;
        next[k][t + 1] += p * 0.1;
      }
    }
    dp = next;
  }

  let winProbability = 0;
  for (let k = 0; k <= n; k++) {
    for (let t = 0; t <= n - k; t++) {
      const totalSuccesses = k + t + Math.floor(t / 2) * 2;
      if (totalSuccesses >= difficulty) {
        winProbability += dp[k][t];
      }
    }
  }

  return Math.max(0, Math.min(100, Math.round(winProbability * 100)));
}
