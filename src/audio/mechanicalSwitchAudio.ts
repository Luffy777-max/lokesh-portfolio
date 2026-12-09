let sharedAudioCtx: AudioContext | null = null;

/**
 * Synthesizes a subtle, tactile WebAudio mechanical keycap switch "thock"
 * with zero external audio files required.
 */
export function playMechanicalThock(pitchBoost = 1): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }

    const ctx = sharedAudioCtx;
    const now = ctx.currentTime;

    // Low-end switch housing body thock
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175 * pitchBoost, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.032);

    oscGain.gain.setValueAtTime(0.085, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.038);

    // Tactile top-out transient
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'sine';
    clickOsc.frequency.setValueAtTime(1150 * pitchBoost, now);
    clickOsc.frequency.exponentialRampToValueAtTime(260, now + 0.012);

    clickGain.gain.setValueAtTime(0.03, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.015);
  } catch {
    // Ignore autoplay-blocked audio contexts silently
  }
}
