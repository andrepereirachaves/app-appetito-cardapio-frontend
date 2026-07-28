import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  ClipboardList,
  Printer,
  CheckCircle2,
  Clock,
  Utensils,
  Bike,
  Volume2,
  VolumeX,
  PhoneCall,
  Search,
  Filter,
  RefreshCw,
  UserCheck
} from 'lucide-react';
import { Order, OrderStatus } from '../../types';

export const OrderManager: React.FC = () => {
  const {
    orders,
    updateOrderStatus,
    playBeepSound,
    audioAlertsEnabled,
    setAudioAlertsEnabled,
    reloadAll,
  } = useStore();

  const [selectedOrderForPrint, setSelectedOrderForPrint] = useState<Order | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const columns: { status: OrderStatus; title: string; colorBg: string; colorBadge: string }[] = [
    { status: 'received', title: '1. Novos / Recebidos', colorBg: 'bg-amber-500/10', colorBadge: 'bg-amber-500 text-slate-950' },
    { status: 'preparing', title: '2. Em Preparação', colorBg: 'bg-blue-500/10', colorBadge: 'bg-blue-600 text-white' },
    { status: 'delivering', title: '3. Saiu pra Entrega', colorBg: 'bg-purple-500/10', colorBadge: 'bg-purple-600 text-white' },
    { status: 'completed', title: '4. Entregues / Finalizados', colorBg: 'bg-emerald-500/10', colorBadge: 'bg-emerald-600 text-white' },
  ];

  const handleStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    await updateOrderStatus(orderId, nextStatus);
  };

  const filteredOrders = orders.filter((o) => filterStatus === 'all' || o.status === filterStatus);

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-600 text-white rounded-xl shadow-xs">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900">Gestão de Pedidos em Tempo Real</h3>
            <p className="text-xs text-slate-500">KDS & Gestor de Cozinha para Delivery</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Audio Alert Toggle */}
          <button
            onClick={() => {
              setAudioAlertsEnabled(!audioAlertsEnabled);
              if (!audioAlertsEnabled) playBeepSound();
            }}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors ${
              audioAlertsEnabled
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-slate-100 text-slate-500 border border-slate-200'
            }`}
          >
            {audioAlertsEnabled ? <Volume2 className="w-4 h-4 text-amber-600" /> : <VolumeX className="w-4 h-4" />}
            <span>{audioAlertsEnabled ? 'Som Ativo' : 'Som Mudo'}</span>
          </button>

          <button
            onClick={() => reloadAll()}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors"
            title="Atualizar Pedidos"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.status);

          return (
            <div key={col.status} className="bg-slate-100/80 rounded-2xl p-3 border border-slate-200 flex flex-col h-[650px]">
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wide">
                  {col.title}
                </h4>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${col.colorBadge}`}>
                  {colOrders.length}
                </span>
              </div>

              {/* Order Cards Container */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                {colOrders.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 text-xs italic">
                    Nenhum pedido aqui
                  </div>
                ) : (
                  colOrders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:shadow-md transition-all space-y-3"
                    >
                      {/* Top info */}
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <span className="font-black text-sm text-red-700">{order.displayNumber}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Customer Name */}
                      <div>
                        <p className="font-bold text-xs text-slate-900">{order.customerName}</p>
                        <p className="text-[11px] text-slate-500">{order.customerPhone}</p>
                      </div>

                      {/* Item list count & items */}
                      <div className="space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-xs text-slate-700">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between font-medium">
                            <span>
                              {item.quantity}x {item.product.name}
                            </span>
                            <span className="text-slate-400">R$ {item.itemTotalPrice.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {order.customerNotes && (
                        <p className="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded-md italic border border-amber-200">
                          "{order.customerNotes}"
                        </p>
                      )}

                      <div className="flex justify-between items-center text-xs pt-1">
                        <span className="font-extrabold text-slate-900">Total: R$ {order.total.toFixed(2)}</span>
                        <span className="text-[10px] uppercase font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          {order.paymentMethod === 'pix' ? 'Pix Pago' : 'Cartão'}
                        </span>
                      </div>

                      {/* Actions */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-1">
                        <button
                          onClick={() => setSelectedOrderForPrint(order)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                          title="Imprimir Comprovante Térmico"
                        >
                          <Printer className="w-4 h-4" />
                        </button>

                        {col.status === 'received' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'preparing')}
                            className="flex-1 bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold text-xs py-1.5 rounded-lg transition-colors"
                          >
                            Iniciar Preparo
                          </button>
                        )}

                        {col.status === 'preparing' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'delivering')}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-1.5 rounded-lg transition-colors"
                          >
                            Liberar p/ Entrega
                          </button>
                        )}

                        {col.status === 'delivering' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'completed')}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-1.5 rounded-lg transition-colors"
                          >
                            Marcar Entregue
                          </button>
                        )}

                        {col.status === 'completed' && (
                          <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Concluído
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Thermal Receipt Print Modal Simulator */}
      {selectedOrderForPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white p-6 rounded-2xl max-w-sm w-full font-mono text-xs text-slate-900 space-y-3 shadow-2xl border-t-8 border-amber-400">
            <div className="text-center border-b border-dashed border-slate-300 pb-3">
              <h4 className="font-bold text-sm uppercase">ANDORINHA FOOD</h4>
              <p>CNPJ: 12.345.678/0001-90</p>
              <p>IMPRESSÃO DE COZINHA / DELIVERIES</p>
            </div>

            <div className="border-b border-dashed border-slate-300 pb-2">
              <p className="font-bold text-sm">PEDIDO: {selectedOrderForPrint.displayNumber}</p>
              <p>DATA: {new Date(selectedOrderForPrint.createdAt).toLocaleString()}</p>
              <p>CLIENTE: {selectedOrderForPrint.customerName}</p>
              <p>TEL: {selectedOrderForPrint.customerPhone}</p>
            </div>

            <div className="border-b border-dashed border-slate-300 pb-2 space-y-1">
              <p className="font-bold">ITENS DO PEDIDO:</p>
              {selectedOrderForPrint.items.map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span>
                    {it.quantity}X {it.product.name}
                  </span>
                  <span>R$ {it.itemTotalPrice.toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 pt-1">
              <div className="flex justify-between font-bold">
                <span>TOTAL:</span>
                <span>R$ {selectedOrderForPrint.total.toFixed(2)}</span>
              </div>
              <p className="font-bold text-emerald-700">PAGAMENTO: {selectedOrderForPrint.paymentMethod.toUpperCase()}</p>
            </div>

            <div className="flex gap-2 pt-3">
              <button
                onClick={() => setSelectedOrderForPrint(null)}
                className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-lg"
              >
                Fechar
              </button>
              <button
                onClick={() => {
                  window.print();
                  setSelectedOrderForPrint(null);
                }}
                className="flex-1 py-2 bg-slate-950 text-amber-400 font-bold rounded-lg"
              >
                Imprimir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
