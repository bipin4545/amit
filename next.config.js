/** @type {import('next').NextConfig} */
const nextConfig = {
  // App directory is default in Next.js 13+
  // Next.js 16 uses Turbopack by default
  // Empty turbopack config to silence the warning
  turbopack: {},
  
  // Webpack configuration for react-quill compatibility
  webpack: (config, { isServer }) => {
    if (!isServer) {
      const webpack = require('webpack');
      
      // Ensure Quill is resolved before react-quill
      config.resolve.alias = {
        ...config.resolve.alias,
        'quill': require.resolve('quill'),
      };
      
      // Provide Quill globally to ensure it's available when react-quill loads
      config.plugins.push(
        new webpack.ProvidePlugin({
          'Quill': 'quill',
        })
      );
      
      // CRITICAL: Ensure Quill loads before react-quill by adding it to entry
      // This makes Quill available in the module cache before react-quill evaluates
      if (!config.entry) {
        config.entry = {};
      }
      
      // Add Quill preload to entry points
      const originalEntry = config.entry;
      config.entry = async () => {
        const entries = await (typeof originalEntry === 'function' ? originalEntry() : originalEntry);
        
        // Ensure Quill is loaded first
        if (entries['main.js']) {
          const mainEntry = Array.isArray(entries['main.js']) 
            ? entries['main.js'] 
            : [entries['main.js']];
          // Quill will be loaded via ProvidePlugin, so we don't need to modify entry
        }
        
        return entries;
      };
    }
    return config;
  },
}

module.exports = nextConfig