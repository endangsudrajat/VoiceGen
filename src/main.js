console.log("VoiceGen script loaded");

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM content loaded");
    const textInput = document.getElementById('text-input');
    const languageSelect = document.getElementById('language-select');
    const speedRange = document.getElementById('speed-range');
    const speedVal = document.getElementById('speed-val');
    const previewBtn = document.getElementById('preview-btn');
    const downloadBtn = document.getElementById('download-btn');
    const charCount = document.getElementById('char-count');
    const audioContainer = document.getElementById('audio-container');
    const audioPlayer = document.getElementById('audio-player');
    const loadingSpinner = document.getElementById('loading-spinner');

    if (!textInput || !previewBtn) {
        console.error("Elemen UI tidak ditemukan!");
        return;
    }

    const MAX_CHARS = 200;

    // Update speed display
    speedRange.addEventListener('input', () => {
        speedVal.textContent = speedRange.value;
    });

    // Update char count
    textInput.addEventListener('input', () => {
        const currentLen = textInput.value.length;
        charCount.textContent = `${currentLen} / ${MAX_CHARS} karakter`;

        if (currentLen > MAX_CHARS) {
            charCount.style.color = '#ef4444';
            previewBtn.disabled = true;
            downloadBtn.disabled = true;
        } else {
            charCount.style.color = '';
            previewBtn.disabled = false;
            downloadBtn.disabled = false;
        }
    });

    function getTTSUrl(text, lang, speed) {
        const params = new URLSearchParams({
            ie: 'UTF-8',
            q: text,
            tl: lang,
            client: 'tw-ob',
            ttsspeed: speed
        });
        return `https://translate.google.com/translate_tts?${params.toString()}`;
    }

    // Preview logic
    previewBtn.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (!text) {
            alert('Tolong masukkan teks terlebih dahulu.');
            return;
        }

        const lang = languageSelect.value;
        const speed = speedRange.value;
        const url = getTTSUrl(text, lang, speed);

        console.log("Playing audio:", url);

        loadingSpinner.classList.remove('hidden');

        audioPlayer.src = url;
        audioContainer.classList.remove('hidden');

        audioPlayer.oncanplaythrough = () => {
            loadingSpinner.classList.add('hidden');
            audioPlayer.play().catch(e => {
                console.error("Gagal putar otomatis:", e);
            });
        };

        audioPlayer.onerror = () => {
            loadingSpinner.classList.add('hidden');
            alert("Maaf, gagal memuat suara. Coba gunakan teks yang lebih pendek atau bahasa lain.");
        };
    });

    // Download logic
    downloadBtn.addEventListener('click', () => {
        const text = textInput.value.trim();
        if (!text) {
            alert('Tolong masukkan teks.');
            return;
        }

        const lang = languageSelect.value;
        const speed = speedRange.value;
        const url = getTTSUrl(text, lang, speed);

        console.log("Downloading audio:", url);

        // Untuk download dari Google TTS browser-side, 
        // cara paling stabil adalah membuka URL di tab baru atau menggunakan link tersembunyi
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank'; // Membuka di tab baru untuk memicu download di banyak browser
        a.download = `voicegen-${Date.now()}.mp3`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
        }, 100);
    });
});
