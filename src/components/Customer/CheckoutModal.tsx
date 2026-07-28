import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { X, Truck, Store, MapPin, CreditCard, QrCode, Banknote, Tag, CheckCircle2, AlertCircle, HelpCircle } from 'lucide-react';
import { DeliveryType, PaymentMethod } from '../../types';

export const CheckoutModal: React.FC = () => {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    cart,
    getCartTotal,
    settings,
    placeOrder,
  } = useStore();

  if (!isCheckoutOpen) return null;

  const [customerName, setCustomerName] = useState('Carlos Eduardo');
  const [customerPhone, setCustomerPhone] = useState('(11) 99887-6655');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery');
  
  const [address, setAddress] = useState({
    street: 'Av. Paulista',
    number: '1000',
    complement: 'Apto 122 - Bloco B',
    neighborhood: 'Bela Vista',
    city: 'São Paulo',
    state: 'SP',
  });

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [couponCode, setCouponCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [couponStatusMessage, setCouponStatusMessage] = useState('');
  const [customerNotes, setCustomerNotes] = useState('Por favor, não tocar a campainha, bebê dormindo.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = getCartTotal();
  const deliveryFee = deliveryType === 'delivery' ? (subtotal >= 50 ? 0 : settings.defaultDeliveryFee) : 0;
  const grandTotal = Math.max(0, subtotal + deliveryFee - appliedDiscount);

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'APPETITO10' || code === 'ANDORINHA10') {
      setAppliedDiscount(10.0);
      setCouponStatusMessage('Cupom R$ 10,00 aplicado com sucesso!');
    } else if (code === 'FRETEGRATIS') {
      setAppliedDiscount(deliveryFee);
      setCouponStatusMessage('Cupom Frete Grátis aplicado!');
    } else {
      setCouponStatusMessage('Cupom inválido. Tente APPETITO10');
    }
  };

  const handleConfirmOrder = async () => {
    setIsSubmitting(true);
    try {
      await placeOrder({
        customerName,
        customerPhone,
        deliveryType,
        address: deliveryType === 'delivery' ? address : undefined,
        items: cart,
        subtotal,
        deliveryFee,
        discount: appliedDiscount,
        total: grandTotal,
        paymentMethod,
        paymentStatus: paymentMethod === 'pix' || paymentMethod === 'credit' ? 'paid' : 'pending',
        couponCode: couponCode ? couponCode.toUpperCase() : undefined,
        customerNotes,
        estimatedTime: '25 - 40 min',
        remainingMinutes: 30,
      });
    } catch {
      //
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-xl bg-slate-50 sm:rounded-3xl shadow-2xl my-auto overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header matching screenshot 7 */}
        <div className="bg-white p-4 border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
          <h3 className="font-black text-lg text-red-700 flex items-center gap-2">
            Finalizar Pedido
          </h3>
          <button
            onClick={() => setIsCheckoutOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto">
          {/* Customer Info */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="font-extrabold text-sm text-slate-900">Seus Dados</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase">Nome Completo</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl mt-1 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 uppercase">Telefone / WhatsApp</label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl mt-1 focus:outline-hidden focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>
          </div>

          {/* Tipo de Entrega matching screenshot 7 */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-3">
              <Truck className="w-4 h-4 text-red-600" />
              Tipo de Entrega
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryType('delivery')}
                className={`p-3.5 rounded-xl border font-bold text-xs flex flex-col items-center gap-1.5 transition-all ${
                  deliveryType === 'delivery'
                    ? 'bg-red-600 text-white border-red-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Truck className="w-5 h-5" />
                <span>Entrega</span>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryType('takeout')}
                className={`p-3.5 rounded-xl border font-bold text-xs flex flex-col items-center gap-1.5 transition-all ${
                  deliveryType === 'takeout'
                    ? 'bg-red-600 text-white border-red-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                }`}
              >
                <Store className="w-5 h-5" />
                <span>Retirada no Balcão</span>
              </button>
            </div>
          </div>

          {/* Endereço de Entrega matching screenshot 7 */}
          {deliveryType === 'delivery' && (
            <div className="bg-white p-4 rounded-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-600" />
                  Endereço de Entrega
                </h4>
                <button
                  type="button"
                  className="text-xs font-bold text-red-600 hover:underline"
                >
                  Alterar
                </button>
              </div>

              <div className="p-3 bg-red-50/50 border border-red-100 rounded-xl flex items-start gap-3">
                <div className="p-2 bg-red-100 rounded-lg text-red-700">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="text-xs text-slate-800">
                  <p className="font-bold">Casa</p>
                  <p className="text-slate-600">
                    {address.street}, {address.number} - {address.complement}
                  </p>
                  <p className="text-slate-500">
                    {address.neighborhood}, {address.city} - {address.state}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Forma de Pagamento matching screenshot 7 */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-3">
              <CreditCard className="w-4 h-4 text-red-600" />
              Forma de Pagamento
            </h4>

            <div className="space-y-2.5">
              {/* Online Credit Card */}
              <label
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'credit'
                    ? 'bg-amber-50 border-amber-400 text-slate-900 font-bold'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'credit'}
                    onChange={() => setPaymentMethod('credit')}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <CreditCard className="w-4 h-4 text-slate-700" />
                  <div>
                    <p className="text-xs font-bold">Cartão de Crédito/Débito (Online)</p>
                    <p className="text-[10px] text-slate-500 font-normal">Finalizado pelo app</p>
                  </div>
                </div>
              </label>

              {/* Pix */}
              <label
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'pix'
                    ? 'bg-amber-50 border-amber-400 text-slate-900 font-bold'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'pix'}
                    onChange={() => setPaymentMethod('pix')}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  <div>
                    <p className="text-xs font-bold">Pix</p>
                    <p className="text-[10px] text-emerald-600 font-semibold">Aprovação instantânea</p>
                  </div>
                </div>
              </label>

              {/* Pay on delivery */}
              <label
                className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition-all ${
                  paymentMethod === 'delivery_cash'
                    ? 'bg-amber-50 border-amber-400 text-slate-900 font-bold'
                    : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'delivery_cash'}
                    onChange={() => setPaymentMethod('delivery_cash')}
                    className="accent-amber-500 w-4 h-4"
                  />
                  <Banknote className="w-4 h-4 text-amber-700" />
                  <div>
                    <p className="text-xs font-bold">Pagar na Entrega</p>
                    <p className="text-[10px] text-slate-500 font-normal">Maquininha ou Dinheiro na entrega</p>
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Cupom de Desconto matching screenshot 7 */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-2">
              <Tag className="w-4 h-4 text-red-600" />
              Cupom de Desconto
            </h4>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Insira seu código (Ex: APPETITO10)"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className="flex-1 text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                className="px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs rounded-xl transition-all"
              >
                Aplicar
              </button>
            </div>
            {couponStatusMessage && (
              <p className="text-xs font-bold text-emerald-600 mt-2">{couponStatusMessage}</p>
            )}
          </div>

          {/* Resumo do Pedido matching screenshot 7 */}
          <div className="bg-red-50/60 p-4 rounded-2xl border border-red-100 space-y-3">
            <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
              Resumo do Pedido
            </h4>

            <div className="space-y-2">
              {cart.map((item) => (
                <div key={item.cartItemId} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="w-10 h-10 object-cover rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <p className="font-bold text-slate-900">{item.product.name}</p>
                      <p className="text-[10px] text-slate-500">
                        {item.quantity}x {item.selectedOptions.map((o) => o.optionName).join(', ')}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900">
                    R$ {item.itemTotalPrice.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-red-200/80 space-y-1.5 text-xs text-slate-700">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxa de Entrega</span>
                <span className="font-bold text-emerald-700">
                  {deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2).replace('.', ',')}`}
                </span>
              </div>
              {appliedDiscount > 0 && (
                <div className="flex justify-between text-red-600 font-bold">
                  <span>Desconto</span>
                  <span>- R$ {appliedDiscount.toFixed(2).replace('.', ',')}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-red-200 text-base font-black text-slate-900">
                <span>Total</span>
                <span className="text-red-700">
                  R$ {grandTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            <button
              onClick={handleConfirmOrder}
              disabled={isSubmitting}
              className="w-full mt-3 bg-red-700 hover:bg-red-800 text-white font-extrabold py-3.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50"
            >
              <span>Confirmar Pedido</span>
              <CheckCircle2 className="w-4 h-4" />
            </button>

            <p className="text-[10px] text-slate-500 text-center">
              Ao confirmar, você concorda com os termos de serviço do Appetito.
            </p>
          </div>

          {/* Need help box matching screenshot 7 */}
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-2 text-xs text-blue-900">
            <HelpCircle className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Precisa de ajuda com seu pedido? <a href={`tel:${settings.phone}`} className="font-bold underline">Fale conosco</a>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
