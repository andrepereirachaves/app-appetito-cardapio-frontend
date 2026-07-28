import React from 'react';
import { useStore } from '../../context/StoreContext';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    removeFromCart,
    updateCartQuantity,
    getCartTotal,
    settings,
    setIsCheckoutOpen,
  } = useStore();

  if (!isCartOpen) return null;

  const subtotal = getCartTotal();
  const deliveryFee = settings.defaultDeliveryFee;
  const isFreeDelivery = subtotal >= 50;
  const actualDeliveryFee = isFreeDelivery ? 0 : deliveryFee;
  const grandTotal = subtotal + actualDeliveryFee;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-500" />
            <h3 className="font-extrabold text-base text-slate-900">Sua Sacola</h3>
            <span className="bg-amber-100 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full">
              {cart.reduce((sum, item) => sum + item.quantity, 0)} itens
            </span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h4 className="font-extrabold text-slate-800 text-base">Sua sacola está vazia</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                Adicione lanches deliciosos do cardápio para começar seu pedido!
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.cartItemId}
                className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex gap-3"
              >
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="w-16 h-16 object-cover rounded-xl"
                  referrerPolicy="no-referrer"
                />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="font-extrabold text-xs text-slate-900 truncate">
                      {item.product.name}
                    </h4>
                    <button
                      onClick={() => removeFromCart(item.cartItemId)}
                      className="text-slate-400 hover:text-red-600 transition-colors p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Selected Options Summary */}
                  {item.selectedOptions && item.selectedOptions.length > 0 && (
                    <div className="text-[11px] text-slate-500 mt-1 space-y-0.5">
                      {item.selectedOptions.map((opt, i) => (
                        <p key={i}>
                          • {opt.groupTitle}: <span className="font-medium text-slate-700">{opt.optionName}</span>
                          {opt.price > 0 && ` (+R$ ${(opt.price * opt.quantity).toFixed(2).replace('.', ',')})`}
                        </p>
                      ))}
                    </div>
                  )}

                  {item.notes && (
                    <p className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md mt-1 border border-amber-200/60">
                      Obs: "{item.notes}"
                    </p>
                  )}

                  {/* Quantity and Price */}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1 border border-slate-200">
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, -1)}
                        className="w-5 h-5 rounded-md bg-white text-slate-700 flex items-center justify-center font-bold text-xs hover:bg-slate-200"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black w-5 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQuantity(item.cartItemId, 1)}
                        className="w-5 h-5 rounded-md bg-amber-400 text-slate-950 flex items-center justify-center font-bold text-xs hover:bg-amber-500"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-black text-sm text-slate-900">
                      R$ {item.itemTotalPrice.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary & Checkout Button */}
        {cart.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 space-y-3">
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxa de Entrega</span>
                <span className="font-bold text-emerald-600">
                  {actualDeliveryFee === 0 ? 'Grátis' : `R$ ${actualDeliveryFee.toFixed(2).replace('.', ',')}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm text-slate-900 font-extrabold">
                <span>Total</span>
                <span className="text-lg font-black text-red-600">
                  R$ {grandTotal.toFixed(2).replace('.', ',')}
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
              className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 font-black py-3.5 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 text-sm"
            >
              <span>Finalizar Pedido</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
