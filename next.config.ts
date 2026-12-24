import type { NextConfig } from 'next';

/** GitHub Pages only serves files, so the build writes plain files to `out`. */
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
};

export default config;
