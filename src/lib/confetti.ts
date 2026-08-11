import confetti from 'canvas-confetti';

export function triggerCoinConfetti(options?: { count?: number; originY?: number }) {
  try {
    const count = options?.count || 60;
    const originY = options?.originY ?? 0.7;

    // Golden Coin Burst
    confetti({
      particleCount: count,
      spread: 70,
      origin: { y: originY },
      colors: ['#f59e0b', '#fbbf24', '#d97706', '#a855f7', '#10b981'],
      scalar: 1.2,
      disableForReducedMotion: true,
    });
  } catch (e) {
    console.warn('Confetti animation error:', e);
  }
}

export function triggerSuperRewardBurst() {
  try {
    // Dual cannons celebration burst
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#fbbf24', '#3b82f6', '#ec4899', '#10b981']
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#fbbf24', '#3b82f6', '#ec4899', '#10b981']
    });
  } catch (e) {
    console.warn('Confetti burst error:', e);
  }
}
