import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { X, Plus, Minus, Check, Flame, MessageSquare } from 'lucide-react';
import { SelectedOption } from '../../types';

export const ProductDetailModal: React.FC = () => {
  const { selectedProductForDetail, setSelectedProductForDetail, addToCart } = useStore();

  if (!selectedProductForDetail) return null;

  const product = selectedProductForDetail;

  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  // Selected radio option map (groupId -> optionId)
  const [radioSelections, setRadioSelections] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    product.optionGroups?.forEach((group) => {
      if (group.type === 'radio' && group.options.length > 0) {
        // Default to second option or first
        const defaultOption = group.options.find((o) => o.name.includes('Recomendado')) || group.options[0];
        initial[group.id] = defaultOption.id;
      }
    });
    return initial;
  });

  // Selected checkbox option map (optionId -> quantity)
  const [extraQuantities, setExtraQuantities] = useState<Record<string, number>>({});

  const handleRadioSelect = (groupId: string, optionId: string) => {
    setRadioSelections((prev) => ({ ...prev, [groupId]: optionId }));
  };

  const handleExtraQuantityChange = (optionId: string, delta: number) => {
    setExtraQuantities((prev) => {
      const current = prev[optionId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [optionId]: next };
    });
  };

  // Calculate options price sum
  const calculateOptionsTotal = () => {
    let sum = 0;
    if (!product.optionGroups) return sum;

    product.optionGroups.forEach((group) => {
      if (group.type === 'radio') {
        const selectedId = radioSelections[group.id];
        const opt = group.options.find((o) => o.id === selectedId);
        if (opt) sum += opt.price;
      } else if (group.type === 'checkbox') {
        group.options.forEach((opt) => {
          const qty = extraQuantities[opt.id] || 0;
          sum += opt.price * qty;
        });
      }
    });
    return sum;
  };

  const unitPrice = product.price + calculateOptionsTotal();
  const totalPrice = unitPrice * quantity;

  // Validate required radio groups
  const isFormValid = () => {
    if (!product.optionGroups) return true;
    for (const group of product.optionGroups) {
      if (group.required && group.type === 'radio' && !radioSelections[group.id]) {
        return false;
      }
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!isFormValid()) return;

    // Build SelectedOption array
    const selectedOptionsList: SelectedOption[] = [];

    if (product.optionGroups) {
      product.optionGroups.forEach((group) => {
        if (group.type === 'radio') {
          const selectedId = radioSelections[group.id];
          const opt = group.options.find((o) => o.id === selectedId);
          if (opt) {
            selectedOptionsList.push({
              groupId: group.id,
              groupTitle: group.title,
              optionId: opt.id,
              optionName: opt.name,
              price: opt.price,
              quantity: 1,
            });
          }
        } else if (group.type === 'checkbox') {
          group.options.forEach((opt) => {
            const qty = extraQuantities[opt.id] || 0;
            if (qty > 0) {
              selectedOptionsList.push({
                groupId: group.id,
                groupTitle: group.title,
                optionId: opt.id,
                optionName: opt.name,
                price: opt.price,
                quantity: qty,
              });
            }
          });
        }
      });
    }

    addToCart(product, quantity, selectedOptionsList, notes.trim());
    setSelectedProductForDetail(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-lg bg-white sm:rounded-3xl shadow-2xl overflow-hidden min-h-screen sm:min-h-0 flex flex-col my-auto">
        {/* Top Sticky Header & Close Button */}
        <div className="relative">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-56 sm:h-64 object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30" />

          <button
            onClick={() => setSelectedProductForDetail(null)}
            className="absolute top-4 left-4 p-2.5 bg-black/40 hover:bg-black/60 text-white rounded-full backdrop-blur-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h3 className="text-2xl font-black tracking-tight">{product.name}</h3>
            <p className="text-xs text-slate-200 mt-1 line-clamp-2">{product.description}</p>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-6 flex-1 overflow-y-auto max-h-[60vh] sm:max-h-[50vh]">
          {/* Option Groups */}
          {product.optionGroups && product.optionGroups.length > 0 ? (
            product.optionGroups.map((group) => (
              <div key={group.id} className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Flame className="w-4 h-4 text-red-600" />
                    <h4 className="font-extrabold text-sm text-slate-900">{group.title}</h4>
                  </div>
                  {group.required && (
                    <span className="bg-slate-900 text-amber-400 text-[10px] font-black uppercase px-2 py-0.5 rounded-md">
                      OBRIGATÓRIO
                    </span>
                  )}
                </div>
                {group.description && (
                  <p className="text-xs text-slate-500 mb-3 italic">{group.description}</p>
                )}

                {/* Radio Options (e.g. Ponto da carne) */}
                {group.type === 'radio' && (
                  <div className="space-y-2">
                    {group.options.map((opt) => {
                      const isSelected = radioSelections[group.id] === opt.id;
                      return (
                        <div
                          key={opt.id}
                          onClick={() => handleRadioSelect(group.id, opt.id)}
                          className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                            isSelected
                              ? 'bg-amber-500/10 border-amber-500 text-slate-900 font-bold'
                              : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          <span className="text-xs">{opt.name}</span>
                          <div className="flex items-center gap-2">
                            {opt.price > 0 && (
                              <span className="text-xs font-bold text-slate-600">
                                + R$ {opt.price.toFixed(2).replace('.', ',')}
                              </span>
                            )}
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                isSelected ? 'border-amber-500 bg-amber-500' : 'border-slate-300'
                              }`}
                            >
                              {isSelected && <div className="w-2 h-2 rounded-full bg-slate-950" />}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Checkbox Options (e.g. Adicionais) */}
                {group.type === 'checkbox' && (
                  <div className="space-y-2">
                    {group.options.map((opt) => {
                      const qty = extraQuantities[opt.id] || 0;
                      return (
                        <div
                          key={opt.id}
                          className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200"
                        >
                          <div>
                            <p className="text-xs font-bold text-slate-800">{opt.name}</p>
                            <p className="text-xs text-amber-600 font-extrabold mt-0.5">
                              + R$ {opt.price.toFixed(2).replace('.', ',')}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg">
                            <button
                              onClick={() => handleExtraQuantityChange(opt.id, -1)}
                              disabled={qty === 0}
                              className="w-7 h-7 rounded-md bg-white hover:bg-slate-200 border border-slate-200 text-slate-700 font-bold text-sm flex items-center justify-center disabled:opacity-40"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-black w-5 text-center">{qty}</span>
                            <button
                              onClick={() => handleExtraQuantityChange(opt.id, 1)}
                              className="w-7 h-7 rounded-md bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-sm flex items-center justify-center"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
              Este item não possui adicionais obrigatórios. Escolha a quantidade e adicione à sacola.
            </div>
          )}

          {/* Observações Field matching screenshot 5 */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4">
            <label className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 mb-2">
              <MessageSquare className="w-4 h-4 text-slate-500" />
              Observações
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ex: Tirar cebola, sem picles, molho à parte..."
              className="w-full text-xs p-3 bg-white border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
          </div>
        </div>

        {/* Sticky Footer Bar with Total Price & Confirm Button matching screenshot 5 */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-3">
          {/* Quantity selector */}
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-slate-800 font-bold flex items-center justify-center disabled:opacity-40 hover:bg-slate-200"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-6 text-center text-sm font-black text-slate-900">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-9 h-9 rounded-lg bg-red-600 text-white font-bold flex items-center justify-center hover:bg-red-700"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart button */}
          <button
            onClick={handleAddToCart}
            disabled={!isFormValid()}
            className="flex-1 bg-amber-400 hover:bg-amber-500 disabled:bg-slate-200 text-slate-950 font-extrabold py-3.5 px-4 rounded-xl shadow-xs transition-all flex items-center justify-between text-sm"
          >
            <span>Adicionar à Sacola</span>
            <span className="font-black text-base">R$ {totalPrice.toFixed(2).replace('.', ',')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
