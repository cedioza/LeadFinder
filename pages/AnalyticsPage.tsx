import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const AnalyticsPage: React.FC = () => {
  const [range, setRange] = useState('Last 7 Days');
  const trendData = [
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
    <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8 gap-8 flex flex-col animate-in fade-in duration-500">
      
      {/* Page Header */}
        <div className="flex flex-wrap justify-between items-end gap-4 px-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-[#111418] dark:text-white text-3xl md:text-4xl font-black tracking-tight">Market Intelligence</h1>
            <p className="text-[#617589] dark:text-[#a9bad3] text-base font-medium">Real-time health check and lead discovery trends</p>
          </div>
          <div className="flex gap-3">
            <button className="flex items-center justify-center rounded-xl h-11 px-5 bg-white dark:bg-surface-dark border border-[#f0f2f4] dark:border-transparent text-[#111418] dark:text-white text-sm font-bold shadow-sm hover:shadow-md transition-all">
              <span className="material-symbols-outlined mr-2 text-[#617589] dark:text-[#a9bad3]">calendar_today</span> {range}
            </button>
            <button className="flex items-center justify-center rounded-xl h-11 px-5 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white text-sm font-bold shadow-md hover:brightness-110 transition-all">
              <span className="material-symbols-outlined mr-2">download</span> Export Report
            </button>
          </div>
        </div>

        {/* Global KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 px-4">
          {[
            { label: 'Total Leads Today', value: '1,284', trend: '+12%', trendUp: true },
            { label: 'Success Rate', value: '98.2%', trend: '-0.5%', trendUp: false },
            { label: 'Avg Price Below Market', value: '4.5%', trend: '+2.1%', trendUp: true },
            { label: 'Active Scrapers', value: '14/15', trend: 'Healthy', trendUp: true }
          ].map((stat, idx) => (
            <div key={idx} className="flex flex-col gap-3 rounded-2xl p-6 bg-white dark:bg-surface-dark border border-[#f0f2f4] dark:border-transparent shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <p className="text-[#617589] dark:text-[#a9bad3] text-xs font-bold uppercase tracking-widest">{stat.label}</p>
                <div className={`p-1.5 rounded-lg flex items-center justify-center ${stat.trendUp ? 'bg-success/10 text-success' : 'bg-danger/10 text-danger'}`}>
                  <span className="material-symbols-outlined text-[16px]">{stat.trendUp ? 'trending_up' : 'trending_down'}</span>
                </div>
              </div>
              <div className="flex items-baseline gap-3 mt-1">
                <p className="text-[#111418] dark:text-white text-4xl font-black tracking-tighter">{stat.value}</p>
              </div>
              <p className={`text-sm font-bold mt-1 ${stat.trendUp ? 'text-success' : 'text-danger'}`}>
                {stat.trend} <span className="text-[#617589] dark:text-[#38485d] font-semibold text-xs ml-1">vs last period</span>
              </p>
            </div>
          ))}
        </div>

        {/* Charts & Trends Area */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 px-4">
          
          {/* Main Chart */}
          <div className="xl:col-span-2 flex flex-col rounded-2xl bg-white dark:bg-surface-dark border border-[#f0f2f4] dark:border-transparent p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-[#111418] dark:text-white text-xl font-black">Listing Discovery Trends</h3>
              <button className="text-[#617589] dark:text-[#a9bad3] hover:text-primary dark:hover:text-primary-dark transition-colors">
                <span className="material-symbols-outlined">more_horiz</span>
              </button>
            </div>
            <div className="w-full h-[320px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#38485d" opacity={0.3} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#617589', fontSize: 12, fontWeight: 600 }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#617589', fontSize: 12, fontWeight: 600 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(97, 117, 137, 0.1)' }}
                    contentStyle={{ backgroundColor: '#0b1326', borderRadius: '12px', border: '1px solid #171f33', color: '#fff', fontWeight: 600, boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)' }}
                    itemStyle={{ color: '#0066FF' }}
                  />
                  <Bar dataKey="leads" fill="#0066FF" radius={[6, 6, 0, 0]} barSize={48} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Neighborhood Performance */}
          <div className="flex flex-col rounded-2xl bg-white dark:bg-surface-dark border border-[#f0f2f4] dark:border-transparent p-6 shadow-sm">
            <h3 className="text-[#111418] dark:text-white text-xl font-black mb-8">Top Neighborhoods</h3>
            <div className="flex flex-col gap-6">
              {neighborhoodData.map(n => (
                <div key={n.name} className="space-y-3">
                  <div className="flex justify-between text-sm items-end">
                    <span className="font-bold text-[#111418] dark:text-white">{n.name}</span>
                    <span className="font-bold text-[#617589] dark:text-[#a9bad3]">{n.count} leads</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#f0f2f4] dark:bg-[#0b1326] rounded-full overflow-hidden shadow-inner flex">
                    <div className="bg-primary dark:bg-primary-dark h-full transition-all duration-1000 rounded-full" style={{ width: `${n.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Lower Row: Systems + AI Insights */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 px-4 pb-12">
          
          {/* Bot Health Status */}
          <div className="flex flex-col rounded-2xl bg-white dark:bg-surface-dark border border-[#f0f2f4] dark:border-transparent overflow-hidden shadow-sm">
            <div className="px-6 py-5 border-b border-[#f0f2f4] dark:border-[#38485d]/30 flex justify-between items-center bg-[#f8fafc] dark:bg-surface-dark">
              <h3 className="text-[#111418] dark:text-white text-lg font-black tracking-tight">Scraper Bot Health</h3>
              <span className="text-[10px] bg-success/10 text-success px-3 py-1.5 rounded-full font-bold uppercase tracking-wider">All Systems Operational</span>
            </div>
            <div className="divide-y divide-[#f0f2f4] dark:divide-[#38485d]/30">
              {[
                { id: 'Idealista-MAD-01', time: '2 mins ago', success: '99.8%', latency: '45ms', status: 'ok', icon: 'check_circle' },
                { id: 'Fotocasa-BCN-04', time: '5 mins ago', success: '97.2%', latency: '112ms', status: 'ok', icon: 'check_circle' },
                { id: 'Habitaclia-VAL-02', time: 'Retrying...', success: '82.1%', latency: 'Proxy Timeout', status: 'warn', icon: 'error' }
              ].map(bot => (
                <div key={bot.id} className="flex items-center justify-between p-5 hover:bg-background-light dark:hover:bg-surface-high transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`size-10 rounded-full flex items-center justify-center ${bot.status === 'ok' ? 'bg-success/10 text-success' : 'bg-orange-500/10 text-orange-500'}`}>
                      <span className="material-symbols-outlined text-[20px]">{bot.icon}</span>
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#111418] dark:text-white">{bot.id}</p>
                      <p className="text-xs text-[#617589] dark:text-[#a9bad3] font-medium mt-0.5">{bot.time}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-[#111418] dark:text-white">{bot.success} Success</p>
                    <p className={`text-xs font-bold mt-0.5 uppercase tracking-wider ${bot.status === 'ok' ? 'text-[#617589] dark:text-[#38485d]' : 'text-danger'}`}>{bot.latency}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Promotion Widget */}
          <div className="bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container p-8 md:p-10 rounded-2xl text-white flex flex-col justify-center items-center text-center shadow-xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
            <div className="relative z-10 flex flex-col items-center">
              <div className="size-20 bg-white/10 rounded-full flex items-center justify-center mb-6 backdrop-blur-md border border-white/20 group-hover:scale-110 transition-transform duration-500">
                <span className="material-symbols-outlined text-4xl">auto_awesome</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-black tracking-tight mb-3">Lead Insights are ready</h3>
              <p className="text-blue-100 dark:text-blue-50 text-base md:text-lg max-w-md font-medium leading-relaxed">
                AI has analyzed 45 new potential hot deals in Madrid. We recommend adjusting your FSBO filters to capture the morning peak.
              </p>
              <button className="mt-8 px-8 py-3.5 bg-white text-primary dark:text-[#0b1326] text-sm font-bold uppercase tracking-wider rounded-xl hover:bg-blue-50 dark:hover:bg-white/90 shadow-lg hover:shadow-xl transition-all hover:-translate-y-1">
                Review Opportunities
              </button>
            </div>
          </div>
          
        </div>
      </main>
  );
};

export default AnalyticsPage;
