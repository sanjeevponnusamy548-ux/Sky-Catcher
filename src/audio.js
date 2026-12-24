const MELODY = [392, 494, 587, 494, 440, 523, 659, 523];

export function createAudio() {
  let context = null;
  let muted = true;
  let musicTimer = null;
  let noteIndex = 0;

  function getContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!context) context = new AudioContext();
    return context;
  }

  function tone(frequency, duration = 0.13, volume = 0.045, shape = "sine") {
    if (muted || !context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function startMusic() {
    if (muted || musicTimer !== null) return;
    musicTimer = window.setInterval(() => {
      tone(MELODY[noteIndex % MELODY.length], 0.32, 0.012, "triangle");
      noteIndex += 1;
    }, 420);
  }

  function stopMusic() {
    if (musicTimer === null) return;
    window.clearInterval(musicTimer);
    musicTimer = null;
  }

  async function toggleMute() {
    if (!muted) {
      muted = true;
      stopMusic();
      return true;
    }

    const audioContext = getContext();
    if (!audioContext) return true;
    if (audioContext.state === "suspended") await audioContext.resume();
    muted = false;
    startMusic();
    return false;
  }

  async function unlock() {
    if (muted) return;
    const audioContext = getContext();
    if (audioContext?.state === "suspended") await audioContext.resume();
    startMusic();
  }

  function play(event) {
    if (muted) return;
    const sounds = {
      catch: [740, 988],
      hit: [260, 185],
      bonus: [523, 659, 784, 1047],
      powerup: [587, 784, 988],
      complete: [523, 659, 784, 1047, 784]
    };
    const notes = sounds[event];
    if (!notes) throw new RangeError(`Unknown Sky Catcher sound: ${event}`);
    notes.forEach((frequency, index) => {
      window.setTimeout(() => tone(frequency, 0.16, 0.05, event === "hit" ? "triangle" : "sine"), index * 75);
    });
  }

  function pauseMusic() {
    stopMusic();
  }

  function resumeMusic() {
    startMusic();
  }

  function dispose() {
    stopMusic();
    if (context && context.state !== "closed") void context.close();
  }

  return {
    get muted() { return muted; },
    get available() { return Boolean(window.AudioContext || window.webkitAudioContext); },
    play,
    toggleMute,
    unlock,
    pauseMusic,
    resumeMusic,
    dispose
  };
}
