document.addEventListener('DOMContentLoaded', () => {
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

    async function generateAudioBlob() {
        const text = textInput.value.trim();
        if (!text) {
            alert('Tolong masukkan teks terlebih dahulu.');
            return null;
        }

        const lang = languageSelect.value;
        const speed = speedRange.value;

        // Langsung menggunakan URL Google TTS tanpa proxy lokal untuk GitHub Pages
        // Note: Ini mungkin terkendala CORS di beberapa browser, 
        // tapi merupakan satu-satunya cara tanpa server backend.
        const params = new URLSearchParams({
            ie: 'UTF-8',
            q: text,
            tl: lang,
            client: 'tw-ob',
            ttsspeed: speed
        });

        const url = `https://translate.google.com/translate_tts?${params.toString()}`;

        loadingSpinner.classList.remove('hidden');
        previewBtn.disabled = true;
        downloadBtn.disabled = true;

        try {
            // Untuk preview, kita bisa langsung set src audio tanpa fetch jika fetch kena CORS
            return url;
        } catch (error) {
            console.error(error);
            alert('Maaf, terjadi kesalahan saat melakukan konversi.');
            return null;
        } finally {
            loadingSpinner.classList.add('hidden');
            previewBtn.disabled = false;
            downloadBtn.disabled = false;
        }
    }

    // Preview logic
    previewBtn.addEventListener('click', async () => {
        const url = await generateAudioBlob();
        if (url) {
            audioPlayer.src = url;
            audioContainer.classList.remove('hidden');
            audioPlayer.play().catch(e => {
                console.error("Autoplay diblokir atau kesalahan audio:", e);
            });
        }
    });

    // Download logic
    downloadBtn.addEventListener('click', async () => {
        const text = textInput.value.trim();
        if (!text) return alert('Tolong masukkan teks.');

        const lang = languageSelect.value;
        const speed = speedRange.value;
        const params = new URLSearchParams({
            ie: 'UTF-8',
            q: text,
            tl: lang,
            client: 'tw-ob',
            ttsspeed: speed
        });

        const url = `https://translate.google.com/translate_tts?${params.toString()}`;

        // Trik download file dari URL eksternal
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.download = `voicegen-${Date.now()}.mp3`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    });
});
