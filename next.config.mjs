const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: {
    dirs: ['src/app', 'src/lib', 'src/components'],
  },
  typescript: {
    tsconfigPath: './tsconfig.json',
  },
  compress: true,
};

export default nextConfig;
