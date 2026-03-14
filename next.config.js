/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  // Ensure Meteora SDK and Anchor are transpiled for Next.js
  transpilePackages: ["@meteora-ag/cp-amm-sdk", "@coral-xyz/anchor"],
  experimental: {
    esmExternals: "loose",
  },
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // Browser polyfills (mirrors working TokenClub setup)
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: require.resolve("stream-browserify"),
        buffer: require.resolve("buffer"),
        util: require.resolve("util"),
        assert: require.resolve("assert"),
        http: require.resolve("stream-http"),
        https: require.resolve("https-browserify"),
        os: require.resolve("os-browserify/browser"),
        path: require.resolve("path-browserify"),
        zlib: require.resolve("browserify-zlib"),
      };

      config.plugins.push(
        new (require("webpack")).ProvidePlugin({
          Buffer: ["buffer", "Buffer"],
          process: "process/browser",
        })
      );
    }

    // Force a single copy of Solana libs so PublicKey / TOKEN_PROGRAM_ID
    // are shared between our app and @meteora-ag/cp-amm-sdk
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...config.resolve.alias,
      "@solana/web3.js": require.resolve("@solana/web3.js"),
      "@solana/spl-token": require.resolve("@solana/spl-token"),
    };

    return config;
  },
};

module.exports = nextConfig;
