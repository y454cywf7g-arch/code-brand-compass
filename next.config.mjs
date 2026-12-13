/** @type {import('next').NextConfig} */
const nextConfig = { reactStrictMode: true, output: process.env.STATIC_EXPORT ? 'export' : undefined, trailingSlash: !!process.env.STATIC_EXPORT, images: { unoptimized: true } };
export default nextConfig;
