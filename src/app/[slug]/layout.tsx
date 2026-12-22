import type { CSSProperties } from 'react';
import type { Viewport } from 'next';
import { fetchAppearance } from '@/lib/appearance-server';
import { THEMES, effectivePrimaryHex, themeTokens } from '@/lib/appearance';
import '../appearance.css';

// Aparência do restaurante aplicada no servidor: a página já nasce com o
// layout/tema salvos no núcleo (sem piscar tema errado). Vale para o
// cardápio, o checkout Pix e o acompanhamento do pedido, que ficam sob o
// mesmo slug. Se o núcleo falhar ou a configuração for inválida,
// fetchAppearance devolve o padrão layout-01 + tema claro — o cardápio e o
// carrinho nunca quebram por causa de aparência.
//
// A configuração em si é feita no painel/desktop; aqui só lemos e aplicamos.

interface SlugLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateViewport({
  params,
}: SlugLayoutProps): Promise<Viewport> {
  const { slug } = await params;
  const appearance = await fetchAppearance(slug);
  return { themeColor: effectivePrimaryHex(appearance) };
}

export default async function SlugLayout({ children, params }: SlugLayoutProps) {
  const { slug } = await params;
  const appearance = await fetchAppearance(slug);
  const tokens = themeTokens(appearance.theme, appearance.custom);

  return (
    <div
      className={`appearance-root ${appearance.layout} theme-${appearance.theme}`}
      data-layout={appearance.layout}
      data-theme={appearance.theme}
      style={
        {
          ...tokens,
          colorScheme: THEMES[appearance.theme].dark ? 'dark' : 'light',
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}
