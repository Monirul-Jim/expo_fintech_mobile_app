const REVERSAL_SWEEP_URL = 'https://yzkmaldzbcjafmjbcwxs.supabase.co/functions/v1/process-transfer-reversals';

// A short delay so the sweep runs after this transfer has actually committed
// — the GitHub Actions cron (every 5 min) is just the safety-net fallback.
const SWEEP_DELAY_MS = 2500;

/**
 * Fire-and-forget: schedules the frozen-recipient reversal check shortly
 * after a transfer, so a bad send bounces back in a few seconds instead of
 * waiting for the periodic cron sweep.
 */
export function scheduleReversalSweep() {
  setTimeout(() => {
    fetch(REVERSAL_SWEEP_URL, { method: 'POST' }).catch(() => {});
  }, SWEEP_DELAY_MS);
}
