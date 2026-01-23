
import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const AnalyticsPage: React.FC = () => {
  const [range, setRange] = useState('Last 7 Days');
  const trendData = [
    // ... (rest of data remains same, just adding state)
    { name: 'Mon', leads: 40 },
    { name: 'Tue', leads: 65 },
    { name: 'Wed', leads: 55 },
    { name: 'Thu', leads: 85 },
    { name: 'Fri', leads: 70 },
    { name: 'Sat', leads: 95 },
    { name: 'Sun', leads: 60 },
  ];

  const neighborhoodData = [
    { name: 'Chamberí', count: 428, percent: 85 },
    { name: 'Salamanca', count: 312, percent: 65 },
    { name: 'Malasaña', count: 284, percent: 58 },
    { name: 'Retiro', count: 195, percent: 40 },
    { name: 'Tetuan', count: 154, percent: 32 },
  ];

  return (
    <div className="max-w-[1440px] mx-auto w-full px-6 py-8 gap-6 flex flex-col">
      <div className="flex flex-wrap justify-between items-end gap-4 px-4">
        <div className="flex flex-col gap-1">
          <p className="text-[#111418] dark:text-white text-3xl font-black tracking-tight">Scraper Performance Analytics</p>
          <p className="text-[#617589] dark:text-[#a1b0c0] text-base font-normal">Real-time health check and lead discovery trends</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center justify-center rounded-lg h-10 px-4 bg-[#f0f2f4] dark:bg-[#1c2a38] text-sm font-bold">
            <span className="material-symbols-outlined mr-2">calendar_today</span> Last 7 Days
          </button>
          <button className="flex items-center justify-center rounded-lg h-10 px-4 bg-primary text-white text-sm font-bold">
            <span className="material-symbols-outlined mr-2">download</span> Export Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 px-4">
        {[
          { label: 'Total Leads Today', value: '1,284', trend: '+12%', trendUp: true },
          { label: 'Success Rate', value: '98.2%', trend: '-0.5%', trendUp: false },
          { label: 'Avg Price Below Market', value: '4.5%', trend: '+2.1%', trendUp: true },
          { label: 'Active Scrapers', value: '14/15', trend: 'Healthy', trendUp: true }
        ].map((stat, idx) => (
          <div key={idx} className="flex flex-col gap-2 rounded-xl p-6 bg-white dark:bg-[#1c2a38] border border-[#dbe0e6] dark:border-[#2d3a4a] shadow-sm">
            <p className="text-[#617589] dark:text-[#a1b0c0] text-sm font-semibold uppercase tracking-wider">{stat.label}</p>
            <div className="flex items-baseline gap-2">
              <p className="text-[#111418] dark:text-white text-3xl font-bold">{stat.value}</p>
              <p className={`text-sm font-bold flex items-center ${stat.trendUp ? 'text-success' : 'text-danger'}`}>
                <span className="material-symbols-outlined text-sm">{stat.trendUp ? 'trending_up' : 'trending_down'}</span> {stat.trend}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 px-4">
        <div className="lg:col-span-2 flex flex-col rounded-xl bg-white dark:bg-[#1c2a38] border border-[#dbe0e6] dark:border-[#2d3a4a] p-6">
          <h3 className="text-[#111418] dark:text-white text-lg font-bold mb-6">Listing Discovery Trends</h3>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="leads" fill="#137fec" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col rounded-xl bg-white dark:bg-[#1c2a38] border border-[#dbe0e6] dark:border-[#2d3a4a] p-6">
          <h3 className="text-[#111418] dark:text-white text-lg font-bold mb-6">Top Neighborhoods</h3>
          <div className="flex flex-col gap-5">
            {neighborhoodData.map(n => (
              <div key={n.name} className="space-y-2">
                <div className="flex justify-between text-sm"><span className="font-medium">{n.name}</span><span>{n.count}</span></div>
                <div className="w-full h-2 bg-[#f0f2f4] dark:bg-[#101922] rounded-full overflow-hidden">
                  <div className="bg-primary h-full transition-all duration-1000" style={{ width: `${n.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-4 pb-12">
        <div className="flex flex-col rounded-xl bg-white dark:bg-[#1c2a38] border border-[#dbe0e6] dark:border-[#2d3a4a] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#dbe0e6] dark:border-[#2d3a4a] flex justify-between items-center">
            <h3 className="text-[#111418] dark:text-white text-lg font-bold">Scraper Bot Health</h3>
            <span className="text-xs bg-success/10 text-success px-2 py-1 rounded font-bold uppercase">All Systems Operational</span>
          </div>
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {[
              { id: 'Idealista-MAD-01', time: '2 mins ago', success: '99.8%', latency: '45ms', status: 'ok' },
              { id: 'Fotocasa-BCN-04', time: '5 mins ago', success: '97.2%', latency: '112ms', status: 'ok' },
              { id: 'Habitaclia-VAL-02', time: 'Retrying...', success: '82.1%', latency: 'Proxy Timeout', status: 'warn' }
            ].map(bot => (
              <div key={bot.id} className="flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-slate-900 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${bot.status === 'ok' ? 'bg-success' : 'bg-orange-500'}`} />
                  <div>
                    <p className="text-sm font-bold">{bot.id}</p>
                    <p className="text-xs text-[#617589]">{bot.time}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">{bot.success} Success</p>
                  <p className={`text-xs ${bot.status === 'ok' ? 'text-gray-500' : 'text-danger'}`}>{bot.latency}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-primary p-8 rounded-xl text-white flex flex-col justify-center items-center text-center">
          <span className="material-symbols-outlined text-6xl mb-4">auto_awesome</span>
          <h3 className="text-2xl font-bold mb-2">Lead Insights are ready</h3>
          <p className="text-blue-100 max-w-sm">
            AI has analyzed 45 new potential hot deals in Madrid. We recommend adjusting your FSBO filters to capture the morning peak.
          </p>
          <button className="mt-6 px-8 py-3 bg-white text-primary font-bold rounded-lg hover:bg-blue-50 transition-all">
            Review Opportunities
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;
