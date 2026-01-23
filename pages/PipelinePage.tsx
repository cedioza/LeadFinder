
import React, { useState } from 'react';
import { LeadStatus } from '../types';
import { useLeads } from '../App';
import { Link } from 'react-router-dom';
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import SortableLeadItem from '../components/SortableLeadItem';
import { Lead } from '../types';

interface KanbanColumnProps {
  status: LeadStatus;
  leads: Lead[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, leads }) => {
  const { setNodeRef } = useDroppable({
    id: status,
  });

  return (
    <div className="kanban-column flex flex-col gap-4 min-w-[300px]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-sm uppercase tracking-wider text-[#617589]">{status}</h3>
          <span className="bg-[#dbe0e6] dark:bg-slate-700 text-[#111418] dark:text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            {leads.length}
          </span>
        </div>
        <button className="text-[#617589] hover:text-primary">
          <span className="material-symbols-outlined text-xl">more_horiz</span>
        </button>
      </div>

      <SortableContext
        id={status}
        items={leads.map(l => l.id)}
        strategy={verticalListSortingStrategy}
      >
        <div
          ref={setNodeRef}
          className="flex-1 flex flex-col gap-4 min-h-[300px] transition-colors rounded-xl p-1 bg-transparent"
        >
          {leads.map(lead => (
            <SortableLeadItem key={lead.id} lead={lead} />
          ))}
          {leads.length === 0 && (
            <div className="flex-1 border-2 border-dashed border-[#dbe0e6] dark:border-slate-800 rounded-xl flex flex-col items-center justify-center text-[#617589] opacity-40 py-10 transition-colors hover:bg-white/50 dark:hover:bg-slate-800/50">
              <span className="material-symbols-outlined text-4xl mb-2">move_to_inbox</span>
              <p className="text-xs font-bold uppercase tracking-tight">Drop Lead Here</p>
            </div>
          )}
        </div>
      </SortableContext>

      {leads.length > 0 && (
        <div className="border-2 border-dashed border-[#dbe0e6] dark:border-slate-800 rounded-xl h-16 flex items-center justify-center text-[#617589] cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
          <span className="material-symbols-outlined text-xl">add_circle</span>
        </div>
      )}
    </div>
  );
};

const PipelinePage: React.FC = () => {
  const { leads, updateLeadStatus } = useLeads();
  const [activeLead, setActiveLead] = useState<Lead | null>(null);

  const statuses = [
    LeadStatus.NEW,
    LeadStatus.CALL_MADE,
    LeadStatus.VISIT_SCHEDULED,
    LeadStatus.CONTRACT_SIGNED
  ];

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const lead = leads.find(l => l.id === active.id);
    if (lead) setActiveLead(lead);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveLead(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    let targetStatus: LeadStatus | undefined;
    const overIdStr = String(overId);

    if (statuses.includes(overIdStr as LeadStatus)) {
      targetStatus = overIdStr as LeadStatus;
    } else {
      const overLead = leads.find(l => l.id === overIdStr);
      if (overLead) targetStatus = overLead.status;
    }

    if (targetStatus) {
      const lead = leads.find(l => l.id === activeId);
      if (lead && lead.status !== targetStatus) {
        updateLeadStatus(lead.id, targetStatus);
      }
    }
  };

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
            <Link to="/" className="flex items-center gap-3 px-3 py-2.5 text-[#617589] dark:text-slate-400 hover:bg-background-light dark:hover:bg-slate-800 rounded-lg">
              <span className="material-symbols-outlined">dashboard</span>
              <p className="text-sm font-semibold">Dashboard</p>
            </Link>
            <button className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/10 text-primary">
              <span className="material-symbols-outlined">view_kanban</span>
              <p className="text-sm font-semibold">Pipeline</p>
            </button>
            <Link to="/analytics" className="flex items-center gap-3 px-3 py-2.5 text-[#617589] dark:text-slate-400 hover:bg-background-light dark:hover:bg-slate-800 rounded-lg">
              <span className="material-symbols-outlined">monitoring</span>
              <p className="text-sm font-semibold">Analytics</p>
            </Link>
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
              <div className="size-10 rounded-full bg-cover bg-center border-2 border-primary" style={{ backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCruMo-ElXpujDhxnFx3d_BIdTYq4VnUG_o-S-7z6lJDLmcaEkPjE8gOQSZVJQ-ccCWVXoHTrggGnyeqUmz72gx1g5dPhxg2h_vGZfjtl1zjl5g3Zbk08E5FatZ4pYtZxrzBd4PwVodiYNymlvrE2KeXd5NoE9sc4RLTC5qT_6RyeYHXAbSNV1O-kB9lhvFvLCoLS1Cv3I-6Omq9Dj8pkXgyRyjMYgn9-IjkGI-S790PchIzwsmmuWEwsrMTmSF-eL08RPOd9LgDqE")' }} />
            </div>
          </div>
        </header>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex-1 overflow-x-auto bg-background-light dark:bg-background-dark p-8 flex gap-6 items-start">
            {statuses.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                leads={leads.filter(l => l.status === status)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeLead ? (
              <div className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-xl border border-primary/30 rotate-2 scale-105 pointer-events-none w-[300px]">
                <div className="flex flex-col gap-3">
                  <div className="flex gap-3">
                    <div
                      className="w-16 h-16 bg-cover bg-center rounded-lg shrink-0"
                      style={{ backgroundImage: `url("${activeLead.property.imageUrl}")` }}
                    />
                    <div className="flex flex-col overflow-hidden">
                      <p className="text-sm font-bold text-[#111418] dark:text-white truncate">{activeLead.property.title}</p>
                      <p className="text-xs text-[#617589] mt-1">${activeLead.property.price.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
};

export default PipelinePage;
