window.sfxOn = true;
window.sfxVol = 0.3;
window.sortAudioMode = "synth";
window.uiAudioMode = "sfx";

const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function getAudioContext() {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
}

const sounds = {
    click: new Audio("assets/sfx/click.ogg"),
    swap: new Audio("assets/sfx/swap.ogg"),
    survive: new Audio("assets/sfx/survive.ogg"),
    eliminated: new Audio("assets/sfx/eliminated.ogg"),
    complete: new Audio("assets/sfx/complete.ogg"),
    error: new Audio("assets/sfx/error.ogg"),
    warn: new Audio("assets/sfx/warn.ogg"),
    inform: new Audio("assets/sfx/info.ogg"),
    system: new Audio("assets/sfx/system.ogg")
};

function playFile(file, normalizedHeight = 0.5) {
    const baseAudio = sounds[file];
    
    if (baseAudio && window.sfxOn) {
        const audio = baseAudio.cloneNode();
        audio.volume = window.sfxVol;
        audio.preservesPitch = false;
        audio.playbackRate = 0.5 + normalizedHeight; 
        audio.play().catch(err => console.warn("Audio playback blocked:", err));
    } else if (!baseAudio) {
        console.error("Invalid Argument Passed:", file);
    }
}

const waveformEl = document.getElementById('waveform');
const volumeEl = document.getElementById('volume');

let masterCompressor;
let lastBlipTime = 0;
const MIN_BLIP_INTERVAL = 20;

function getMasterOutput(ctx) {
    if (!masterCompressor) {
        masterCompressor = ctx.createDynamicsCompressor();
        masterCompressor.threshold.setValueAtTime(-12, ctx.currentTime);
        masterCompressor.knee.setValueAtTime(10, ctx.currentTime);
        masterCompressor.ratio.setValueAtTime(12, ctx.currentTime);
        masterCompressor.attack.setValueAtTime(0.002, ctx.currentTime);
        masterCompressor.release.setValueAtTime(0.05, ctx.currentTime);
        masterCompressor.connect(ctx.destination);
    }
    return masterCompressor;
}

function playSynthBlip(normalizedHeight = 0.5, duration = 0.06, typeOverride = null, bypassThrottle = false) {
    if (!window.sfxOn) return;
    
    const nowMs = performance.now();
    if (!bypassThrottle && (nowMs - lastBlipTime < MIN_BLIP_INTERVAL)) {
        return; 
    }
    lastBlipTime = nowMs;
    
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    const freq = 600 + (normalizedHeight * 900);
    
    osc.type = typeOverride || (waveformEl ? waveformEl.value : 'triangle');
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    
    const now = ctx.currentTime;
    const vol = Math.min(0.25, volumeEl ? parseFloat(volumeEl.value) : window.sfxVol);
    
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.exponentialRampToValueAtTime(vol || 0.05, now + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    
    osc.connect(gainNode);
    gainNode.connect(getMasterOutput(ctx));
    
    osc.start(now);
    osc.stop(now + duration + 0.01);
}

function sendClick(value = 50, maxValue = 100) {
    const normalizedHeight = Math.max(0, Math.min(1, value / maxValue));
    
    if (window.sortAudioMode === "synth") {
        playSynthBlip(normalizedHeight, 0.05);
    } else {
        playFile("click", normalizedHeight);
    }
}

function sendSwap(value = 50, maxValue = 100) {
    const normalizedHeight = Math.max(0, Math.min(1, value / maxValue));
    
    if (window.sortAudioMode === "synth") {
        playSynthBlip(normalizedHeight, 0.09, 'sawtooth');
    } else {
        playFile("swap", normalizedHeight);
    }
}
function sendSurvive(value = 50, maxValue = 100) {
    const normalizedHeight = Math.max(0, Math.min(1, value / maxValue));
    
    if (window.sortAudioMode === "synth" && (!overhead)) {
        playSynthBlip(normalizedHeight, 0.07, 'sine');
    } else {
        playFile("survive", normalizedHeight);
    }
}

function sendEliminated(value = 50, maxValue = 100) {
    const normalizedHeight = Math.max(0, Math.min(1, value / maxValue));
    
    if (window.sortAudioMode === "synth") {
        playSynthBlip(normalizedHeight * 0.25, 0.14, 'square', true);
    } else {
        playFile("eliminated", normalizedHeight);
    }
}
function sendComplete() {
    if (window.sortAudioMode === "synth" && (!overhead)) {
        [0.2, 0.45, 0.7, 1.0].forEach((h, i) => {
            setTimeout(() => playSynthBlip(h, 0.15, 'sine', true), i * 60);
        });
    } else {
        playFile("complete", 0.5);
    }
}

function sendError() {
    if (window.uiAudioMode === "synth") {
        playSynthBlip(0.15, 0.15, 'sawtooth', true);
        setTimeout(() => playSynthBlip(0.05, 0.25, 'sawtooth', true), 120);
    } else {
        playFile("error", 0.5);
    }
}

function sendWarn() {
    if (window.uiAudioMode === "synth") {
        playSynthBlip(0.35, 0.1, 'triangle', true);
        setTimeout(() => playSynthBlip(0.35, 0.12, 'triangle', true), 130);
    } else {
        playFile("warn", 0.5);
    }
}

function sendSys() {
    if (window.uiAudioMode === "synth") {
        playSynthBlip(0.5, 0.08, 'sine', true);
        setTimeout(() => playSynthBlip(0.75, 0.12, 'sine', true), 70);
    } else {
        playFile("system", 0.5);
    }
}

function sendInfo() {
    if (window.uiAudioMode === "synth" && (!overhead)) {
        playSynthBlip(0.65, 0.1, 'sine', true);
    } else {
        playFile("inform", 0.5);
    }
}

const notes = [
    { note: 'C4', freq: 261.63, key: 'a' },
    { note: 'D4', freq: 293.66, key: 's' },
    { note: 'E4', freq: 329.63, key: 'd' },
    { note: 'F4', freq: 349.23, key: 'f' },
    { note: 'G4', freq: 392.00, key: 'g' },
    { note: 'A4', freq: 440.00, key: 'h' },
    { note: 'B4', freq: 493.88, key: 'j' },
    { note: 'C5', freq: 523.25, key: 'k' }
];

const activeOscillators = {};
const keyboardEl = document.getElementById('keyboard');

if (keyboardEl) {
    notes.forEach(n => {
        const btn = document.createElement('button');
        btn.className = 'key';
        btn.dataset.note = n.note;
        btn.innerHTML = `${n.note}<span>${n.key.toUpperCase()}</span>`;
        
        btn.addEventListener('mousedown', () => startNote(n));
        btn.addEventListener('mouseup', () => stopNote(n));
        btn.addEventListener('mouseleave', () => stopNote(n));
        
        keyboardEl.appendChild(btn);
    });
}

function startNote(n) {
    const ctx = getAudioContext();
    if (activeOscillators[n.note]) return;
    
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    osc.type = waveformEl ? waveformEl.value : 'sawtooth';
    osc.frequency.setValueAtTime(n.freq, ctx.currentTime);
    
    const now = ctx.currentTime;
    const targetVol = volumeEl ? parseFloat(volumeEl.value) : window.sfxVol;
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.exponentialRampToValueAtTime(targetVol || 0.001, now + 0.03);
    
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    osc.start();
    activeOscillators[n.note] = { osc, gainNode };
    
    const el = document.querySelector(`[data-note="${n.note}"]`);
    if (el) el.classList.add('active');
}

function stopNote(n) {
    const active = activeOscillators[n.note];
    if (!active) return;
    
    const { osc, gainNode } = active;
    const now = audioCtx.currentTime;
    
    gainNode.gain.setValueAtTime(gainNode.gain.value, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.stop(now + 0.16);
    
    delete activeOscillators[n.note];
    const el = document.querySelector(`[data-note="${n.note}"]`);
    if (el) el.classList.remove('active');
}

window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const found = notes.find(n => n.key === e.key.toLowerCase());
    if (found) startNote(found);
});

window.addEventListener('keyup', (e) => {
    const found = notes.find(n => n.key === e.key.toLowerCase());
    if (found) stopNote(found);
});