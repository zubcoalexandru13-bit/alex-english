'use strict';
// Озвучка и распознавание (Web Speech API), звуковые эффекты.
const Speech = {
  canSpeak: 'speechSynthesis' in window,
  Recognition: window.SpeechRecognition || window.webkitSpeechRecognition,
  voices() { return this.canSpeak ? speechSynthesis.getVoices().filter((v) => /^en[-_]/i.test(v.lang)) : []; },
  say(text, voice, rate = 0.9) {
    if (!this.canSpeak) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = rate;
    const v = this.voices().find((x) => x.voiceURI === voice);
    if (v) { u.voice = v; u.lang = v.lang; }
    speechSynthesis.speak(u);
  },
  listen() {
    return new Promise((ok, no) => {
      const r = new this.Recognition();
      r.lang = 'en-US'; r.maxAlternatives = 4;
      r.onresult = (e) => ok([...e.results[0]].map((a) => a.transcript));
      r.onerror = (e) => no(new Error(e.error));
      r.onend = () => no(new Error('no-speech'));
      r.start();
    });
  }
};
let actx = null;
function chime(good) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    actx.resume();
    (good ? [660, 880] : [220, 180]).forEach((f, i) => {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.11;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch { /* без звука */ }
}
