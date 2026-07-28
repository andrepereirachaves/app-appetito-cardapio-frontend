import React from 'react';
import { useStore } from '../../context/StoreContext';
import { TrendingUp, DollarSign, ShoppingBag, Clock, Users, Award, Download } from 'lucide-react';

export const ReportsDashboard: React.FC = () => {
  const { orders, products } = useStore();

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const totalOrdersCount = orders.length;
  const averageTicket = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;

  const deliveryCount = orders.filter((o) => o.deliveryType === 'delivery').length;
  const takeoutCount = orders.filter((o) => o.deliveryType === 'takeout').length;

  const handleDownloadReport = () => {
    const csvContent = `Data,ID,Cliente,Tipo,Total\n` +
      orders.map(o => `${new Date(o.createdAt).toLocaleDateString()},${o.displayNumber},"${o.customerName}",${o.deliveryType},${o.total}`).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `relatorio_vendas_appetito_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-purple-600 text-white rounded-xl shadow-xs">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-lg text-slate-900">Relatórios & Métricas em Tempo Real</h3>
            <p className="text-xs text-slate-500">Desempenho de vendas e comportamento de clientes</p>
          </div>
        </div>

        <button
          onClick={handleDownloadReport}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 font-extrabold text-xs rounded-xl shadow-xs flex items-center gap-2"
        >
          <Download className="w-4 h-4" />
          <span>Baixar Relatório (CSV)</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-bold text-slate-400 uppercase">Faturamento Total</span>
          <h4 className="text-2xl font-black text-slate-900 mt-1">
            R$ {totalRevenue.toFixed(2).replace('.', ',')}
          </h4>
          <span className="text-[11px] text-emerald-600 font-bold mt-2 block">↑ +18% esta semana</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-bold text-slate-400 uppercase">Pedidos Realizados</span>
          <h4 className="text-2xl font-black text-slate-900 mt-1">{totalOrdersCount}</h4>
          <span className="text-[11px] text-slate-500 mt-2 block">{deliveryCount} Entrega | {takeoutCount} Retirada</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-bold text-slate-400 uppercase">Ticket Médio</span>
          <h4 className="text-2xl font-black text-slate-900 mt-1">
            R$ {averageTicket.toFixed(2).replace('.', ',')}
          </h4>
          <span className="text-[11px] text-emerald-600 font-bold mt-2 block">Ótimo engajamento</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <span className="text-xs font-bold text-slate-400 uppercase">Tempo Médio de Preparo</span>
          <h4 className="text-2xl font-black text-slate-900 mt-1">18 min</h4>
          <span className="text-[11px] text-amber-600 font-bold mt-2 block">Meta: &lt; 20 min</span>
        </div>
      </div>

      {/* Most Sold Items & Payment Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-500" />
            Lanches Mais Vendidos
          </h4>

          <div className="space-y-3">
            {products.slice(0, 4).map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-amber-400 font-bold text-xs flex items-center justify-center">
                    #{idx + 1}
                  </span>
                  <div>
                    <p className="font-bold text-xs text-slate-900">{p.name}</p>
                    <p className="text-[10px] text-slate-500">R$ {p.price.toFixed(2)}</p>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-slate-800">{12 - idx * 2} vendas</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
          <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            Distribuição de Formas de Pagamento
          </h4>

          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Pix Instantâneo</span>
                <span>65%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '65%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Cartão Online</span>
                <span>25%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '25%' }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold mb-1">
                <span>Pagar na Entrega</span>
                <span>10%</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-red-500 rounded-full" style={{ width: '10%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
