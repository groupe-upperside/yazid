import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
    agentRules: false,
    reactCompiler: true,
    reactStrictMode: true,
    output: 'standalone',
    experimental: {optimizePackageImports: ['react-icons']},
    images: {
        remotePatterns: [{protocol: 'https', hostname: 'images.prismic.io'}],
        qualities: [75, 100],
    },
};

export default nextConfig;
