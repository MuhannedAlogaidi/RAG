import { defineConfig } from 'vite'

// The file:// preview embeds one script. Keep the PDF module lazy for hosted builds.
export default defineConfig({
  plugins: [
    {
      name: 'orbit-standalone-preview',
      apply: 'build',
      config(config, env) {
        if (env.mode === 'demo' && config.base === './') {
          return { build: { rollupOptions: { output: { inlineDynamicImports: true } } } }
        }
      },
    },
  ],
})
