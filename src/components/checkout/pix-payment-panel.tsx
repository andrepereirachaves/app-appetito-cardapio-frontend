'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, LoaderCircle, QrCode, RefreshCw } from 'lucide-react';
import { createPixCharge, getPixCharge, type PixCharge } from '@/lib/api';
import { formatCurrencyBRL } from '@/lib/format';

const POLL_INTERVAL_MS = 5_000;
const MAX_POLLS = 120;

function isExpired(charge: PixCharge | null, now: number) {
  return charge?.status === 'expired' || Boolean(charge?.expires_at && Date.parse(charge.expires_at) <= now);
}

function formatRemaining(expiresAt: string, now: number) {
  const seconds = Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function qrImageSource(value: string) {
  return value.startsWith('data:') ? value : `data:image/png;base64,${value}`;
}

export function PixPaymentPanel({ orderId }: { orderId: string }) {
  const [charge, setCharge] = useState<PixCharge | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(Date.now());
  const pollCount = useRef(0);
  const pollInFlight = useRef(false);
  const cancelled = useRef(false);
  const initialLoadFor = useRef('');

  const createCharge = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const nextCharge = await createPixCharge(orderId);
      if (!nextCharge) throw new Error('O núcleo não retornou os dados da cobrança Pix.');
      setCharge(nextCharge);
      pollCount.current = 0;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível gerar a cobrança Pix.');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    cancelled.current = false;
    if (initialLoadFor.current === orderId) {
      return () => {
        cancelled.current = true;
      };
    }
    initialLoadFor.current = orderId;
    setLoading(true);
    getPixCharge(orderId)
      .then((existingCharge) => {
        if (cancelled.current || initialLoadFor.current !== orderId) return;
        if (existingCharge) {
          setCharge(existingCharge);
          setLoading(false);
          return;
        }
        return createCharge();
      })
      .catch((cause: unknown) => {
        if (cancelled.current || initialLoadFor.current !== orderId) return;
        setError(cause instanceof Error ? cause.message : 'Não foi possível consultar a cobrança Pix.');
        setLoading(false);
      });
    return () => {
      cancelled.current = true;
    };
  }, [createCharge, orderId]);

  useEffect(() => {
    if (!charge || charge.status !== 'pending') return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [charge]);

  useEffect(() => {
    if (!charge || charge.status !== 'pending' || isExpired(charge, Date.now()) || pollCount.current >= MAX_POLLS) return;
    const timer = window.setInterval(async () => {
      if (Date.parse(charge.expires_at) <= Date.now()) {
        window.clearInterval(timer);
        return;
      }
      if (pollCount.current >= MAX_POLLS) {
        window.clearInterval(timer);
        return;
      }
      if (document.visibilityState !== 'visible' || pollInFlight.current) return;
      pollCount.current += 1;
      pollInFlight.current = true;
      try {
        const latest = await getPixCharge(orderId);
        if (latest) setCharge(latest);
      } catch {
        // Falhas transitórias não alteram o status confirmado pelo núcleo.
      } finally {
        pollInFlight.current = false;
        if (pollCount.current >= MAX_POLLS) window.clearInterval(timer);
      }
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [charge, orderId]);

  const copyPixCode = async () => {
    if (!charge?.copy_paste_code) return;
    try {
      await navigator.clipboard.writeText(charge.copy_paste_code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Não foi possível copiar automaticamente. Selecione e copie o código Pix.');
    }
  };

  const expired = isExpired(charge, now);
  const paid = charge?.status === 'paid';

  return (
    <section data-testid="pix-payment-panel" className="bg-surface-card rounded-2xl shadow-card p-4 sm:p-6 space-y-4" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 shrink-0 rounded-full bg-action-primary/15 flex items-center justify-center">
          {loading ? <LoaderCircle className="w-5 h-5 animate-spin" /> : <QrCode className="w-5 h-5" />}
        </div>
        <div>
          <h2 className="text-base font-bold text-text-primary font-display">Pagamento via Pix</h2>
          <p className="text-sm text-text-secondary">
            {loading ? 'Preparando sua cobrança…' : paid ? 'Pagamento confirmado pelo núcleo.' : expired ? 'Esta cobrança Pix expirou.' : 'Aguardando pagamento.'}
          </p>
        </div>
      </div>

      {error && <p role="alert" className="rounded-xl bg-status-error/10 p-3 text-sm text-status-error">{error}</p>}

      {loading && !charge && <div className="h-40 flex items-center justify-center"><LoaderCircle className="w-7 h-7 animate-spin text-action-primary" /></div>}

      {charge && !paid && !expired && (
        <>
          <div className="flex flex-col items-center gap-3 rounded-xl bg-white p-4">
            {charge.qr_code_base64 ? (
              <div role="img" aria-label="QR Code para pagamento Pix" className="w-56 h-56 max-w-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${qrImageSource(charge.qr_code_base64)}")` }} />
            ) : <div className="w-56 h-56 flex items-center justify-center text-center text-sm text-text-muted">QR Code indisponível nesta cobrança.</div>}
            <p className="text-xs text-gray-600">Escaneie o QR Code no aplicativo do seu banco</p>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-surface-subtle p-3">
            <span className="text-sm text-text-secondary">Valor da cobrança</span>
            <strong className="text-lg text-text-primary">R$ {formatCurrencyBRL(charge.amount_cents / 100)}</strong>
          </div>

          <div className="space-y-2">
            <label htmlFor={`pix-code-${orderId}`} className="block text-sm font-semibold text-text-primary">Pix copia e cola</label>
            <textarea id={`pix-code-${orderId}`} readOnly value={charge.copy_paste_code || ''} className="w-full min-h-20 resize-y rounded-xl border border-border-default bg-surface-section p-3 text-xs text-text-primary" aria-label="Código Pix copia e cola" />
            <button type="button" onClick={copyPixCode} disabled={!charge.copy_paste_code} className="min-h-12 w-full rounded-xl bg-action-primary px-4 py-3 font-bold text-text-on-brand disabled:opacity-50 flex items-center justify-center gap-2">
              {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
              {copied ? 'Pix copiado!' : 'Copiar código Pix'}
            </button>
          </div>

          <p className="text-center text-sm text-text-secondary" data-testid="pix-countdown">
            Expira em <strong className="text-text-primary">{formatRemaining(charge.expires_at, now)}</strong>
          </p>
          {pollCount.current >= MAX_POLLS && <p className="text-center text-xs text-text-muted">A consulta automática foi pausada. Atualize a página para consultar novamente.</p>}
        </>
      )}

      {paid && (
        <div className="rounded-xl bg-status-success/10 p-4 text-center">
          <p className="font-bold text-status-success">Pagamento confirmado</p>
          <p className="mt-1 text-sm text-text-secondary">Seu pedido segue para acompanhamento aqui nesta página.</p>
        </div>
      )}

      {expired && (
        <div className="space-y-3 text-center">
          <p className="text-sm text-text-secondary">Gere uma nova cobrança para continuar. Seu pedido não será recriado.</p>
          <button type="button" onClick={createCharge} disabled={loading} className="min-h-12 w-full rounded-xl bg-action-primary px-4 py-3 font-bold text-text-on-brand disabled:opacity-50 flex items-center justify-center gap-2">
            <RefreshCw className="w-5 h-5" /> Gerar novo Pix
          </button>
        </div>
      )}

      {error && !loading && (!charge || expired) && (
        <button type="button" onClick={createCharge} className="min-h-12 w-full rounded-xl bg-action-primary px-4 py-3 font-bold text-text-on-brand flex items-center justify-center gap-2">
          <RefreshCw className="w-5 h-5" /> Tentar gerar cobrança novamente
        </button>
      )}
    </section>
  );
}
