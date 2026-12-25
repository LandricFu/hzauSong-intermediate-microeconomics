export default {
  base: './',
  build: {
    // The offline application embeds its only JS bundle in the HTML file.
    chunkSizeWarningLimit: 1024,
    modulePreload: false,
    outDir: '.build',
    rollupOptions: { output: { inlineDynamicImports: true } },
  },
}
