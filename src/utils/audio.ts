let audioCtx: AudioContext | null = null;

/**
 * Initializes the audio context on user interaction.
 * Browsers block audio unless initiated by a direct user gesture.
 */
export function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Plays a realistic wooden/plastic pointer click/tick tick sound.
 * @param pitchMultiplier A multiplier to pitch down the ticks as the wheel slows down.
 */
export function playTickSound(pitchMultiplier: number = 1) {
  try {
    const ctx = initAudioContext();
    if (!ctx) return;

    const time = ctx.currentTime;
    
    // Create oscillator and gain nodes
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'triangle';
    
    // Physics click sound: very short pitch sweep
    // High pitch that slides down rapidly mimics the pluck and release of a physical peg flapper
    const startFreq = 1100 * pitchMultiplier;
    const endFreq = 180 * pitchMultiplier;
    
    osc.frequency.setValueAtTime(startFreq, time);
    osc.frequency.exponentialRampToValueAtTime(endFreq, time + 0.04);

    // Gain envelope: tight decay to avoid bleeding
    gainNode.gain.setValueAtTime(0.08, time); // Subtle volume
    gainNode.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(time);
    osc.stop(time + 0.05);
  } catch (error) {
    console.warn('Audio click playback blocked or failed', error);
  }
}

/**
 * Plays a cosmic premium electronics winning fanfare chord (C major ascending arpeggio with a retro synth feeling).
 */
export function playWinnerFanfare() {
  try {
    const ctx = initAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // We will play C4, E4, G4, C5, E5, C6 notes rapidly in sequence to build a majestic chord
    const notes = [
      261.63, // C4
      329.63, // E4
      392.00, // G4
      523.25, // C5
      659.25, // E5
      1046.50  // C6
    ];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      // Alternate types to create rich rich textures (sawtooth & sine)
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);

      // Simple low pass filter to give a warm premium aura rather than harsh buzz
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1500, now + idx * 0.08);

      // Volume envelope for arpeggio
      const noteStart = now + idx * 0.08;
      const duration = 1.2 - idx * 0.05;

      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.linearRampToValueAtTime(0.08, noteStart + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.0001, noteStart + duration);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(noteStart);
      osc.stop(noteStart + duration);
    });

    // Add a background deep low-pad swell for extra fullness and premium warmth
    const baseOsc = ctx.createOscillator();
    const baseGain = ctx.createGain();
    baseOsc.type = 'sine';
    baseOsc.frequency.setValueAtTime(130.81, now); // C3 chord support base
    
    baseGain.gain.setValueAtTime(0.0001, now);
    baseGain.gain.linearRampToValueAtTime(0.12, now + 0.3);
    baseGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

    baseOsc.connect(baseGain);
    baseGain.connect(ctx.destination);
    
    baseOsc.start(now);
    baseOsc.stop(now + 2.0);

  } catch (error) {
    console.warn('Audio win playback blocked or failed', error);
  }
}
