import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  const textInput = document.getElementById('text-input') as HTMLTextAreaElement;
  const languageSelect = document.getElementById('language-select') as HTMLSelectElement;
  const speedRange = document.getElementById('speed-range') as HTMLInputElement;
  const speedVal = document.getElementById('speed-val') as HTMLSpanElement;
  const previewBtn = document.getElementById('preview-btn') as HTMLButtonElement;
  const downloadBtn = document.getElementById('download-btn') as HTMLButtonElement;
  const charCount = document.getElementById('char-count') as HTMLDivElement;
  const audioContainer = document.getElementById('audio-container') as HTMLDivElement;
  const audioPlayer = document.getElementById('audio-player') as HTMLAudioElement;
  const loadingSpinner = document.getElementById('loading-spinner') as HTMLDivElement;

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

  async function generateAudioBlob(): Promise<Blob | null> {
    const text = textInput.value.trim();
    if (!text) {
      alert('Tolong masukkan teks terlebih dahulu.');
      return null;
    }

    const lang = languageSelect.value;
    const speed = speedRange.value;

    // Using our local proxy to bypass CORS
    const params = new URLSearchParams({
      ie: 'UTF-8',
      q: text,
      tl: lang,
      client: 'tw-ob',
      ttsspeed: speed
    });

    const url = `/api/tts?${params.toString()}`;

    loadingSpinner.classList.remove('hidden');
    previewBtn.disabled = true;
    downloadBtn.disabled = true;

    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Gagal mengambil audio');
      const blob = await response.blob();
      return blob;
    } catch (error) {
      console.error(error);
      alert('Maaf, terjadi kesalahan saat melakukan konversi. Coba lagi nanti.');
      return null;
    } finally {
      loadingSpinner.classList.add('hidden');
      previewBtn.disabled = false;
      downloadBtn.disabled = false;
    }
  }

  // Preview logic
  previewBtn.addEventListener('click', async () => {
    const blob = await generateAudioBlob();
    if (blob) {
      const audioUrl = URL.createObjectURL(blob);
      audioPlayer.src = audioUrl;
      audioContainer.classList.remove('hidden');
      audioPlayer.play();
    }
  });

  // Download logic
  downloadBtn.addEventListener('click', async () => {
    const blob = await generateAudioBlob();
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `voicegen-${Date.now()}.mp3`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  });
});
