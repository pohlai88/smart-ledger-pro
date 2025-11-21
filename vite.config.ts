import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, PluginOption } from "vite";
import { resolve } from 'path'

// Conditionally import Spark plugins (for backward compatibility with Spark environment)
// These are optional - app works without them in Vercel deployment
const sparkPlugins: PluginOption[] = []

try {
  // Try to import Spark plugins - they may not be available in Vercel deployment
  // Using require() here because dynamic import doesn't work in Vite config files
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const sparkPluginModule = require("@github/spark/spark-vite-plugin")
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const iconProxyModule = require("@github/spark/vitePhosphorIconProxyPlugin")

  if (sparkPluginModule?.default && iconProxyModule?.default) {
    sparkPlugins.push(
      iconProxyModule.default() as PluginOption,
      sparkPluginModule.default() as PluginOption,
    )
  }
} catch {
  // Spark plugins not available - app will work without them (Vercel deployment)
  // This is expected when deploying to Vercel
}

const projectRoot = process.env.PROJECT_ROOT || import.meta.dirname

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Spark plugins (optional - only loaded if available)
    ...sparkPlugins,
  ],
  resolve: {
    alias: {
      '@': resolve(projectRoot, 'src')
    }
  },
  build: {
    minify: 'esbuild',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-select'],
          'chart-vendor': ['recharts', 'd3'],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});
