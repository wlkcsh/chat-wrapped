import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const STRICT_PRIVACY_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; connect-src 'none'; object-src 'none'; base-uri 'self';";

function strictPrivacyCspPlugin(): Plugin {
  return {
    name: 'strict-privacy-csp',
    apply: 'build',
    transformIndexHtml(html: string) {
      const metaTag = `    <meta http-equiv="Content-Security-Policy" content="${STRICT_PRIVACY_CSP}" />\n`;
      return html.replace('</head>', `${metaTag}  </head>`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), strictPrivacyCspPlugin()],
  worker: {
    format: 'es',
  },
});
