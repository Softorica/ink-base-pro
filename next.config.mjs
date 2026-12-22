/** @type {import('next').NextConfig} */
const djangoOrigin = process.env.DJANGO_API_ORIGIN || 'http://127.0.0.1:8000';

const nextConfig = {
    skipTrailingSlashRedirect: true,
    sassOptions: {
        quietDeps: true, // Suppresses warnings from dependencies
        api: 'modern-compiler',

    },
    async rewrites() {
        return [
            {
                source: '/api/v1/:path*',
                destination: `${djangoOrigin}/api/v1/:path*/`,
            },
        ];
    },
};

export default nextConfig;
