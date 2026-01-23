
import React from 'react';
import { MOCK_LEADS } from '../constants';
import { LeadStatus } from '../types';

const PipelinePage: React.FC = () => {
  const statuses = [
    LeadStatus.NEW,
    LeadStatus.CALL_MADE,
    LeadStatus.VISIT_SCHEDULED,
    LeadStatus.CONTRACT_SIGNED
  ];

  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-[#dbe0e6] dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between p-4 shrink-0">
        <div className="flex flex-col gap-8">
          <div className="flex gap-3 items-center">
            <div className="bg-primary text-white size-10 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined">radar</span>
            </div>
            <div className="flex flex-col">
              <h1 className="text-[#111418] dark:text-white text-base font-bold leading-tight">LeadPro CRM</h1>
              <p className="text-[#617589] dark:text-slate-400 text-xs font-medium">Premium Agent Plan</p>
            </div>
          </div>
          <nav className="flex flex-col gap-1">
            <button className="flex items-center gap-3 px-3 py-2.5 text-[#617589] dark:text-slate-400 hover:bg-background-light dark:hover:bg-slate-800 rounded-lg">
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-semibold">Dashboard</p>
            </button>
            <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary">
              <span className="material-symbols-outlined">view_kanban</span>
              <p className="text-sm font-semibold">Pipeline</p>
            </button>
            <button className="flex items-center gap-3 px-3 py-2.5 text-[#617589] dark:text-slate-400 hover:bg-background-light dark:hover:bg-slate-800 rounded-lg">
              <span className="material-symbols-outlined">monitoring</span>
              <p className="text-sm font-semibold">Analytics</p>
            </button>
          </nav>
        </div>
        <button className="flex w-full cursor-pointer items-center justify-center overflow-hidden rounded-lg h-11 bg-primary text-white text-sm font-bold tracking-wide shadow-md hover:bg-primary/90 transition-all">
          <span className="material-symbols-outlined mr-2">add</span> Add New Lead
        </button>
      </aside>

      {/* Kanban Board Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-[#dbe0e6] dark:border-slate-800 bg-white dark:bg-slate-900 px-8 py-4">
          <div className="flex items-center gap-6">
            <h2 className="text-[#111418] dark:text-white text-xl font-bold">Pipeline Management</h2>
            <label className="flex items-center min-w-[300px] h-10 bg-background-light dark:bg-slate-800 rounded-lg px-3 gap-2">
              <span className="material-symbols-outlined text-[#617589]">search</span>
              <input className="w-full border-none bg-transparent focus:ring-0 text-sm" placeholder="Search leads..." />
            </label>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-bold">James Wilson</p>
                <p className="text-[10px] text-[#617589] font-medium uppercase mt-1">Top Performer</p>
              </div>
              <div className="size-10 rounded-full bg-cover bg-center border-2 border-primary" style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCruMo-ElXpujDhxnFx3d_BIdTYq4VnUG_o-S-7z6lJDLmcaEkPjE8gOQSZVJQ-ccCWVXoHTrggGnyeqUmz72gx1g5dPhxg2h_vGZfjtl1zjl5g3Zbk08E5FatZ4pYtZxrzBd4PwVodiYNymlvrE2KeXd5NoE9sc4RLTC5qT_6RyeYHXAbSNV1O-kB9lhvFvLCoLS1Cv3I-6Omq9Dj8pkXgyRyjMYgn9-IjkGI-S790PchIzwsmmuWEwsrMTmSF-eL08RPOd9LgDqE")'}} />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-x-auto bg-background-light dark:bg-background-dark p-8 flex gap-6 items-start">
          {statuses.map((status) => {
            const statusLeads = MOCK_LEADS.filter(l => l.status === status);
            return (
              <div key={status} className="kanban-column flex flex-col gap-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm uppercase tracking-wider text-[#617589]">{status}</h3>
                    <span className="bg-[#dbe0e6] dark:bg-slate-700 text-[#111418] dark:text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {statusLeads.length}
                    </span>
                  </div>
                  <button className="text-[#617589] hover:text-primary"><span className="material-symbols-outlined text-xl">more_horiz</span></button>
                </div>

                {statusLeads.map(lead => (
                  <div key={lead.id} className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-[#dbe0e6] dark:border-slate-800 hover:shadow-md transition-all group cursor-pointer">
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        {lead.stagnantDays && (
                          <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-2 py-1 rounded">
                            {lead.stagnantDays} Days Stagnant
                          </span>
                        )}
                        {lead.status === LeadStatus.VISIT_SCHEDULED && (
                          <span className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-1 rounded">
                            {lead.nextFollowUp}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-3">
                        <div 
                          className="w-16 h-16 bg-cover bg-center rounded-lg shrink-0" 
                          style={{backgroundImage: `url("${lead.property.imageUrl}")`}}
                        />
                        <div className="flex flex-col overflow-hidden">
                          <p className="text-sm font-bold text-[#111418] dark:text-white truncate">{lead.property.title}</p>
                          <p className="text-xs text-[#617589] mt-1">${lead.property.price.toLocaleString()}</p>
                        </div>
                      </div>
                      {lead.nextFollowUp && lead.status === LeadStatus.CALL_MADE && (
                        <div className="flex items-center gap-2 bg-background-light dark:bg-slate-800 p-2 rounded-lg">
                          <span className="material-symbols-outlined text-sm text-primary">history</span>
                          <p className="text-[10px] text-[#617589] font-medium">Follow-up: {lead.nextFollowUp}</p>
                        </div>
                      )}
                      <div className="flex gap-2 pt-2">
                        <button className="flex-1 bg-primary text-white text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1">
                          <span className="material-symbols-outlined text-sm">phone</span> Call
                        </button>
                        <button className="flex-1 bg-background-light dark:bg-slate-800 text-[#111418] dark:text-white text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1">
                          <span className="material-symbols-outlined text-sm">mail</span> Email
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                
                <div className="border-2 border-dashed border-[#dbe0e6] dark:border-slate-800 rounded-xl h-24 flex items-center justify-center text-[#617589] cursor-pointer hover:bg-gray-50 transition-colors">
                  <span className="material-symbols-outlined text-2xl">add_circle</span>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};

export default PipelinePage;
