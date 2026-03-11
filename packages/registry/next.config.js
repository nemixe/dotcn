/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@dotcn/core", "@dotcn/primitives"],
};

module.exports = nextConfig;
