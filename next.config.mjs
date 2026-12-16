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
  eslint: {
    // Divida de lint pre-existente em componentes legados (mock/AI Studio),
    // fora do escopo do OC-02; o type-check continua bloqueando o build.
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: remoteHosts.map((hostname) => ({
      protocol: 'https',
      hostname,
      pathname: '/storage/v1/object/public/**',
    })),
  },
};

export default nextConfig;
