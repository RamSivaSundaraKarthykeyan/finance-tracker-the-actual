/** @type {import('next').NextConfig} */
const nextConfig = {
  /* config options here */
  reactCompiler: true,
  output: 'standalone',      // adding this line allows docker to copy the necessary files from the project
};

export default nextConfig;
