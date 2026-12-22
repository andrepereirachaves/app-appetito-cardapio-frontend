/**
 * Hosts HTTPS permitidos para imagens remotas (next/image), separados por
 * virgula em IMAGE_REMOTE_HOSTS (ex.: "seu-projeto.supabase.co").
 * Nenhum host fixo no codigo. A variavel e lida no build.
 * @type {import('next').NextConfig}
 */
// OpenNext/Cloudflare: expoe os bindings do wrangler.jsonc no `next dev`.
// Import dinamico e so em desenvolvimento para nao exigir a devDependency
// @opennextjs/cloudflare no runtime standalone/Docker de producao.
if (process.env.NODE_ENV === 'development') {
  const { initOpenNextCloudflareForDev } = await import('@opennextjs/cloudflare');
  await initOpenNextCloudflareForDev();
}

const remoteHosts = (process.env.IMAGE_REMOTE_HOSTS || '')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);

const nextConfig = {
  output: 'standalone',
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'DENY' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
      ],
    }];
  },
  images: {
    // Sem otimizacao de imagem: no Cloudflare Workers ela exigiria o
    // binding Images (recurso pago/transformacoes). Hoje o cardapio usa
    // <img> puro (sem next/image), entao isto nao muda a tela atual; se
    // next/image entrar, a imagem remota e servida como veio da origem.
    // Reavaliar ao sair do teste gratuito.
    unoptimized: true,
    remotePatterns: remoteHosts.map((hostname) => ({
      protocol: 'https',
      hostname,
      pathname: '/storage/v1/object/public/**',
    })),
  },
};

export default nextConfig;
