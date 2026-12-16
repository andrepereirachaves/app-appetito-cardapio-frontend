/**
 * Hosts HTTPS permitidos para imagens remotas (next/image), separados por
 * virgula em IMAGE_REMOTE_HOSTS (ex.: "seu-projeto.supabase.co").
 * Nenhum host fixo no codigo. A variavel e lida no build.
 * @type {import('next').NextConfig}
 */
const remoteHosts = (process.env.IMAGE_REMOTE_HOSTS || '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

const nextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: remoteHosts.map((hostname) => ({
      protocol: 'https',
      hostname,
      pathname: '/storage/v1/object/public/**',
    })),
  },
};

export default nextConfig;
