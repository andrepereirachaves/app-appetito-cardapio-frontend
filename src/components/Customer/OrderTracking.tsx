import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import {
  ArrowLeft,
  Share2,
  Clock,
  CheckCircle2,
  Utensils,
  Bike,
  Home,
  PhoneCall,
  MessageCircle,
  AlertTriangle,
  HelpCircle,
  MapPin,
  Store,
  Compass,
  Search
} from 'lucide-react';
import { OrderStatus } from '../../types';

export const OrderTracking: React.FC = () => {
  const { activeOrder, setActiveTab, settings, orders, setActiveOrder } = useStore();
  const [searchOrderNumber, setSearchOrderNumber] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<string[]>([
    'Olá! Estou a caminho do seu endereço com o seu pedido quentinho!',
  ]);
  const [newMessage, setNewMessage] = useState('');

  if (!activeOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-extrabold text-slate-900">Acompanhar Pedido</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Digite o número do seu pedido ou selecione na lista para ver o status em tempo real.
          </p>

          <div className="flex gap-2 max-w-sm mx-auto">
            <input
              type="text"
              placeholder="Ex: #88219"
              value={searchOrderNumber}
              onChange={(e) => setSearchOrderNumber(e.target.value)}
              className="flex-1 text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-400"
            />
            <button
              onClick={() => {
                const found = orders.find((o) => o.displayNumber === searchOrderNumber || o.displayNumber === `#${searchOrderNumber}`);
                if (found) setActiveOrder(found);
              }}
              className="px-4 py-2 bg-amber-400 hover:bg-amber-500 font-bold text-xs rounded-xl"
            >
              Buscar
            </button>
          </div>

          {orders.length > 0 && (
            <div className="pt-4 border-t border-slate-200 text-left">
              <p className="text-xs font-bold text-slate-700 mb-2">Seus últimos pedidos:</p>
              <div className="space-y-2">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    onClick={() => setActiveOrder(o)}
                    className="p-3 bg-slate-50 hover:bg-amber-50/50 rounded-xl border border-slate-200 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div>
                      <p className="font-bold text-xs text-slate-900">{o.displayNumber} • R$ {o.total.toFixed(2)}</p>
                      <p className="text-[10px] text-slate-500">{new Date(o.createdAt).toLocaleTimeString()} • {o.items.length} itens</p>
                    </div>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-900">
                      {o.status === 'delivering' ? 'A Caminho' : o.status === 'preparing' ? 'Em Preparação' : 'Recebido'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  const order = activeOrder;

  // Visual Stepper configuration matching screenshot 1
  const steps: { key: OrderStatus; label: string; icon: React.ReactNode }[] = [
    { key: 'received', label: 'Pedido Recebido', icon: <CheckCircle2 className="w-5 h-5" /> },
    { key: 'preparing', label: 'Em Preparação', icon: <Utensils className="w-5 h-5" /> },
    { key: 'delivering', label: 'A caminho', icon: <Bike className="w-5 h-5" /> },
    { key: 'completed', label: 'Entregue', icon: <Home className="w-5 h-5" /> },
  ];

  const getStepIndex = (status: OrderStatus) => {
    switch (status) {
      case 'received': return 0;
      case 'preparing': return 1;
      case 'delivering': return 2;
      case 'completed': return 3;
      default: return 0;
    }
  };

  const currentStepIndex = getStepIndex(order.status);

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    setChatMessages((prev) => [...prev, `Você: ${newMessage}`]);
    setNewMessage('');
    setTimeout(() => {
      setChatMessages((prev) => [...prev, 'Motoboy: Perfeito, combinado!']);
    }, 1200);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-4 space-y-4 pb-24">
      {/* Top Bar Header matching screenshot 1 */}
      <div className="flex items-center justify-between py-2">
        <button
          onClick={() => setActiveTab('menu')}
          className="p-2 text-slate-700 hover:bg-slate-100 rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="font-extrabold text-xl text-red-700 tracking-tight">{settings.name}</h2>
        <button
          onClick={() => {
            navigator.clipboard?.writeText?.(window.location.href);
            alert('Link do pedido copiado!');
          }}
          className="p-2 text-slate-700 hover:bg-slate-100 rounded-full"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>

      {/* Top Estimated Delivery Time Card matching screenshot 1 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              PEDIDO {order.displayNumber}
            </span>
            <h3 className="text-sm font-extrabold text-red-700 mt-0.5">
              Previsão de entrega: {order.estimatedTime}
            </h3>
          </div>
        </div>

        {/* Timer pill */}
        <div className="inline-flex items-center gap-2 bg-amber-400 text-slate-950 font-bold text-xs px-3 py-2 rounded-xl shadow-2xs">
          <Clock className="w-4 h-4" />
          <span>Restam aprox. {order.remainingMinutes || 15} min</span>
        </div>
      </div>

      {/* Status do Pedido Stepper matching screenshot 1 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-5">
          <Bike className="w-4 h-4 text-red-600" />
          Status do Pedido
        </h4>

        {/* Stepper horizontal line & icons */}
        <div className="relative flex items-center justify-between max-w-xs mx-auto mb-4">
          {/* Connecting line */}
          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 bg-slate-200 -z-0" />
          <div
            className="absolute left-4 top-1/2 -translate-y-1/2 h-1 bg-amber-500 transition-all duration-500 -z-0"
            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
          />

          {steps.map((step, idx) => {
            const isDone = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isDone
                      ? 'bg-amber-600 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-red-600 text-white ring-4 ring-red-100 scale-110 shadow-md'
                      : 'bg-slate-200 text-slate-400'
                  }`}
                >
                  {step.icon}
                </div>
              </div>
            );
          })}
        </div>

        {/* Labels underneath */}
        <div className="grid grid-cols-4 text-center text-[11px] font-bold text-slate-700 leading-tight">
          <span className={currentStepIndex >= 0 ? 'text-amber-900 font-extrabold' : 'text-slate-400'}>
            Pedido Recebido
          </span>
          <span className={currentStepIndex >= 1 ? 'text-amber-900 font-extrabold' : 'text-slate-400'}>
            Em Preparação
          </span>
          <span className={currentStepIndex >= 2 ? 'text-red-700 font-black' : 'text-slate-400'}>
            A caminho
          </span>
          <span className={currentStepIndex >= 3 ? 'text-emerald-700 font-extrabold' : 'text-slate-400'}>
            Entregue
          </span>
        </div>
      </div>

      {/* Map simulation & Driver card matching screenshot 1 */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
        {/* Map graphic canvas */}
        <div className="relative h-48 bg-slate-100 overflow-hidden flex items-center justify-center">
          <img
            src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?w=600&auto=format&fit=crop&q=80"
            alt="Mapa de Entrega"
            className="w-full h-full object-cover opacity-80"
            referrerPolicy="no-referrer"
          />

          {/* Rider animated pin overlay */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-red-600 text-white p-2.5 rounded-full shadow-lg ring-4 ring-red-200 animate-bounce">
            <Bike className="w-5 h-5" />
          </div>

          {/* Destination pin overlay */}
          <div className="absolute bottom-4 right-8 bg-slate-900 text-amber-400 p-2 rounded-full shadow-md">
            <Home className="w-4 h-4" />
          </div>
        </div>

        {/* Driver Profile card matching screenshot 1 */}
        {order.driver ? (
          <div className="p-4 bg-white flex items-center justify-between border-t border-slate-100">
            <div className="flex items-center gap-3">
              <img
                src={order.driver.avatarUrl}
                alt={order.driver.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-red-500 shadow-xs"
                referrerPolicy="no-referrer"
              />
              <div>
                <h5 className="font-extrabold text-sm text-slate-900">{order.driver.name}</h5>
                <p className="text-[11px] text-slate-500 font-medium">
                  ⭐ {order.driver.rating} • {order.driver.vehicle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`tel:${order.driver.phone}`}
                className="p-2.5 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-xs transition-colors"
                title="Ligar para o entregador"
              >
                <PhoneCall className="w-4 h-4" />
              </a>
              <button
                onClick={() => setChatOpen(!chatOpen)}
                className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-full transition-colors"
                title="Mensagem"
              >
                <MessageCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="p-3 text-center text-xs text-slate-500 bg-slate-50">
            O restaurante está preparando seu pedido. Em breve um entregador será atribuído!
          </div>
        )}

        {/* Driver Chat Drawer */}
        {chatOpen && (
          <div className="p-3 bg-slate-50 border-t border-slate-200 space-y-2">
            <div className="max-h-32 overflow-y-auto space-y-1.5 p-2 bg-white rounded-xl border border-slate-200 text-xs">
              {chatMessages.map((msg, i) => (
                <div key={i} className="p-1.5 rounded-lg bg-slate-100 text-slate-800">
                  {msg}
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enviar mensagem para o entregador..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                className="flex-1 text-xs p-2 bg-white border border-slate-200 rounded-lg focus:outline-hidden"
              />
              <button
                onClick={handleSendMessage}
                className="px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg"
              >
                Enviar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detalhes do Pedido Card matching screenshot 1 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
          <Utensils className="w-4 h-4 text-red-600" />
          Detalhes
        </h4>

        {/* Item list */}
        <div className="space-y-3">
          {order.items.map((item) => (
            <div key={item.cartItemId} className="flex items-start justify-between text-xs">
              <div className="flex gap-2.5">
                <span className="font-black bg-red-100 text-red-900 px-2 py-0.5 rounded-md h-fit">
                  {item.quantity}x
                </span>
                <div>
                  <p className="font-bold text-slate-900">{item.product.name}</p>
                  {item.notes && <p className="text-[11px] text-slate-500">{item.notes}</p>}
                </div>
              </div>
              <span className="font-bold text-slate-900">
                R$ {item.itemTotalPrice.toFixed(2).replace('.', ',')}
              </span>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="pt-3 border-t border-slate-200 space-y-1 text-xs text-slate-600">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-bold">R$ {order.subtotal.toFixed(2).replace('.', ',')}</span>
          </div>
          <div className="flex justify-between">
            <span>Taxa de Entrega</span>
            <span className="font-bold text-emerald-600">
              {order.deliveryFee === 0 ? 'Grátis' : `R$ ${order.deliveryFee.toFixed(2).replace('.', ',')}`}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-black text-slate-900">
            <span className="text-red-700">Total</span>
            <span className="text-red-700">R$ {order.total.toFixed(2).replace('.', ',')}</span>
          </div>
        </div>

        {/* Customer Note Callout matching screenshot 1 */}
        {order.customerNotes && (
          <div className="p-3 bg-red-50/70 border border-red-100 rounded-xl text-xs text-slate-700 italic">
            "{order.customerNotes}"
          </div>
        )}
      </div>

      {/* PRECISA DE AJUDA? Section matching screenshot 1 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
        <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-wider">
          PRECISA DE AJUDA?
        </h4>

        <button
          onClick={() => alert(`Suporte do ${settings.name}: Ligar para ${settings.phone}`)}
          className="w-full py-3 px-4 bg-red-50 hover:bg-red-100 border border-red-200 text-red-900 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <HelpCircle className="w-4 h-4 text-red-600" />
          <span>Problemas com o pedido</span>
        </button>

        <button
          onClick={() => alert('Incidente reportado para a central Appetito.')}
          className="w-full py-3 px-4 bg-red-100 hover:bg-red-200 text-red-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
        >
          <AlertTriangle className="w-4 h-4 text-red-700" />
          <span>Denunciar incidente</span>
        </button>
      </div>

      {/* Endereço de Entrega Card matching screenshot 1 */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 mb-2">
          <MapPin className="w-4 h-4 text-red-600" />
          Endereço de Entrega
        </h4>
        {order.address ? (
          <div className="text-xs text-slate-600 space-y-0.5">
            <p className="font-bold text-slate-800">
              {order.address.street}, {order.address.number} {order.address.complement && `- ${order.address.complement}`}
            </p>
            <p>{order.address.neighborhood}, {order.address.city} - {order.address.state}</p>
          </div>
        ) : (
          <p className="text-xs text-slate-500">Retirada no Balcão do Restaurante ({settings.address})</p>
        )}
      </div>
    </div>
  );
};
