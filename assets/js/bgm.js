/*
 * NOOTECH e-Content: original, synthesized calm study background music.
 * No external audio files or third-party libraries are required.
 * Audio starts only after the learner presses Play.
 */
(() => {
    "use strict";

    const playButton = document.getElementById("bgmToggle");
    const volumeSlider = document.getElementById("bgmVolume");

    if (!playButton || !volumeSlider) {
        return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
        playButton.textContent = "Background audio is not supported";
        playButton.disabled = true;
        volumeSlider.disabled = true;
        return;
    }

    let audioContext = null;
    let masterGain = null;
    let playing = false;
    let cycleTimer = null;

    const TEMPO = 66;
    const BEAT = 60 / TEMPO;
    const BAR = BEAT * 4;
    const CYCLE = BAR * 8;

    // Original, slow C-major / A-minor / F-major / G-suspended study motif.
    const chords = [
        [48, 55, 60, 64, 71],
        [45, 52, 57, 60, 64],
        [41, 48, 53, 57, 64],
        [43, 50, 55, 60, 65]
    ];

    const melody = [
        [0, 76, 1.55], [1.5, 79, 1.25], [3, 81, 1.6],
        [5, 79, 1.2], [6, 76, 1.65],
        [8, 72, 1.5], [9.5, 76, 1.2], [11, 79, 1.7],
        [13, 76, 1.25], [14, 72, 1.6],
        [16, 74, 1.5], [17.5, 77, 1.25], [19, 81, 1.7],
        [21, 79, 1.25], [22, 77, 1.6],
        [24, 79, 1.5], [25.5, 76, 1.2], [27, 74, 1.7],
        [29, 72, 1.25], [30, 74, 1.6]
    ];

    function midiToFrequency(note) {
        return 440 * Math.pow(2, (note - 69) / 12);
    }

    function createVoice(frequency, startAt, duration, instrument, volume) {
        const voiceGain = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        const oscillator = audioContext.createOscillator();

        filter.type = "lowpass";
        filter.frequency.value = instrument === "flute" ? 2600 : 1500;
        filter.Q.value = 0.45;

        oscillator.type = instrument === "flute" ? "sine" : "triangle";
        oscillator.frequency.setValueAtTime(frequency, startAt);

        if (instrument === "flute") {
            // A very soft second harmonic gives the lead a breathy flute-like tone.
            const harmonic = audioContext.createOscillator();
            const harmonicGain = audioContext.createGain();
            harmonic.type = "sine";
            harmonic.frequency.setValueAtTime(frequency * 2, startAt);
            harmonicGain.gain.setValueAtTime(0.08, startAt);
            harmonic.connect(harmonicGain);
            harmonicGain.connect(filter);
            harmonic.start(startAt);
            harmonic.stop(startAt + duration + 0.35);
        }

        const attack = instrument === "flute" ? 0.16 : 0.012;
        const peak = volume;
        const releaseStart = startAt + Math.max(attack + 0.08, duration - 0.24);

        voiceGain.gain.setValueAtTime(0.0001, startAt);
        voiceGain.gain.linearRampToValueAtTime(peak, startAt + attack);

        if (instrument === "piano") {
            voiceGain.gain.exponentialRampToValueAtTime(
                Math.max(0.0001, peak * 0.22),
                startAt + Math.min(0.45, duration * 0.55)
            );
        } else {
            voiceGain.gain.setValueAtTime(peak * 0.82, releaseStart);
        }

        voiceGain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
        oscillator.connect(filter);
        filter.connect(voiceGain);
        voiceGain.connect(masterGain);
        oscillator.start(startAt);
        oscillator.stop(startAt + duration + 0.03);
    }

    function scheduleMusic(startAt) {
        // Soft piano-like chord tones, spaced to leave room for concentration.
        Array.from({ length: 8 }, (_, barIndex) => {
            const chord = chords[barIndex % chords.length];
            const barStart = startAt + barIndex * BAR;
            [0, 2].forEach((beatOffset) => {
                const noteStart = barStart + beatOffset * BEAT;
                chord.slice(0, 4).forEach((note, noteIndex) => {
                    createVoice(
                        midiToFrequency(note),
                        noteStart + noteIndex * 0.035,
                        1.65,
                        "piano",
                        0.026
                    );
                });
            });
        });

        // Gentle flute-like melody; the phrase resolves and loops without a gap.
        melody.forEach(([beatOffset, note, duration]) => {
            createVoice(
                midiToFrequency(note),
                startAt + beatOffset * BEAT,
                duration,
                "flute",
                0.045
            );
        });
    }

    function updateButton() {
        playButton.setAttribute("aria-pressed", String(playing));
        playButton.textContent = playing
            ? "♫ Pause calm background music"
            : "♫ Play calm background music";
    }

    async function startMusic() {
        if (!audioContext) {
            audioContext = new AudioContextClass();
            masterGain = audioContext.createGain();
            masterGain.gain.value = Number(volumeSlider.value);
            masterGain.connect(audioContext.destination);
        }

        await audioContext.resume();
        playing = true;
        updateButton();

        const firstStart = audioContext.currentTime + 0.12;
        scheduleMusic(firstStart);

        cycleTimer = window.setInterval(() => {
            if (playing && audioContext && audioContext.state === "running") {
                scheduleMusic(audioContext.currentTime + 0.12);
            }
        }, CYCLE * 1000);
    }

    function pauseMusic() {
        playing = false;
        if (cycleTimer !== null) {
            window.clearInterval(cycleTimer);
            cycleTimer = null;
        }
        if (audioContext) {
            audioContext.suspend();
        }
        updateButton();
    }

    playButton.addEventListener("click", async () => {
        playButton.disabled = true;
        try {
            if (playing) {
                pauseMusic();
            } else {
                await startMusic();
            }
        } catch (error) {
            console.error("Background music could not start:", error);
            playButton.textContent = "Unable to start background music";
        } finally {
            playButton.disabled = false;
        }
    });

    volumeSlider.addEventListener("input", () => {
        if (masterGain && audioContext) {
            masterGain.gain.setTargetAtTime(
                Number(volumeSlider.value),
                audioContext.currentTime,
                0.08
            );
        }
    });

    updateButton();
})();
