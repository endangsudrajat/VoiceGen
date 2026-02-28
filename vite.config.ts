import { defineConfig } from 'vite';

export default defineConfig({
    server: {
        proxy: {
            '/api/tts': {
                target: 'https://translate.google.com/translate_tts',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api\/tts/, ''),
                headers: {
                    'Referer': 'https://translate.google.com/',
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                }
            }
        }
    }
});
