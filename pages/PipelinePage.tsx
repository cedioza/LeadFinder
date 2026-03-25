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
import Header from '../components/Header';

interface KanbanColumnProps {
  status: LeadStatus;
  leads: Lead[];
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, leads }) => {
  const { setNodeRef } = useDroppable({
    id: status,
  });

  return (
    <div className="kanban-column flex flex-col gap-4 min-w-[320px] max-w-[320px]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-sm uppercase tracking-wider text-[#617589] dark:text-[#a9bad3]">{status.replace('_', ' ')}</h3>
          <span className="bg-[#f0f2f4] dark:bg-[#111418] text-[#111418] dark:text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
            {leads.length}
          </span>
        </div>
        <button className="text-[#617589] dark:text-[#a9bad3] hover:text-primary dark:hover:text-primary-dark transition-colors">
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
            <div className="flex-1 border-2 border-dashed border-[#dbe0e6] dark:border-[#38485d] rounded-xl flex flex-col items-center justify-center text-[#617589] dark:text-[#a9bad3] opacity-60 py-10 transition-colors hover:bg-white/50 dark:hover:bg-surface-dark/50">
              <span className="material-symbols-outlined text-4xl mb-2">move_to_inbox</span>
              <p className="text-xs font-bold uppercase tracking-tight">Drop Lead Here</p>
            </div>
          )}
        </div>
      </SortableContext>

      {leads.length > 0 && (
        <div className="border-2 border-dashed border-[#dbe0e6] dark:border-[#38485d] rounded-xl h-14 flex items-center justify-center text-[#617589] dark:text-[#a9bad3] cursor-pointer hover:bg-gray-50 dark:hover:bg-surface-dark transition-colors mt-2">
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
    <div className="flex flex-1 overflow-hidden">
      {/* Kanban Board Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-[#f0f2f4] dark:border-[#171f33] bg-white dark:bg-[#0b1326] px-8 py-4 z-10">
            <div className="flex items-center gap-6">
              <h2 className="text-[#111418] dark:text-white text-2xl font-black tracking-tight">Lead Pipeline</h2>
              <label className="hidden md:flex items-center min-w-[300px] h-10 bg-[#f0f2f4] dark:bg-surface-dark rounded-lg px-3 gap-2 border border-transparent focus-within:border-primary/50 transition-colors">
                <span className="material-symbols-outlined text-[#617589] dark:text-[#a9bad3]">search</span>
                <input className="w-full border-none bg-transparent focus:ring-0 text-sm dark:text-white placeholder:text-[#617589] dark:placeholder:text-[#a9bad3]" placeholder="Search pipeline..." />
              </label>
            </div>
            <div className="flex items-center gap-4">
              <button className="flex items-center justify-center gap-2 h-10 px-4 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white text-sm font-bold tracking-wide shadow-md hover:brightness-110 transition-all rounded-lg">
                <span className="material-symbols-outlined text-lg">add</span> New Deal
              </button>
            </div>
          </header>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div className="flex-1 overflow-x-auto overflow-y-auto bg-[#f8fafc] dark:bg-[#0b1326] p-8 flex gap-6 items-start h-full pb-24">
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
                <div className="bg-white dark:bg-surface-high rounded-xl p-4 shadow-2xl border border-primary/30 ring-2 ring-primary dark:ring-primary-dark rotate-3 scale-105 pointer-events-none w-[320px]">
                  <div className="flex flex-col gap-3">
                    <div className="flex gap-3">
                      <div
                        className="w-16 h-16 bg-cover bg-center rounded-lg shrink-0 shadow-inner"
                        style={{ backgroundImage: `url("${activeLead.property.imageUrl}")` }}
                      />
                      <div className="flex flex-col overflow-hidden justify-center">
                        <p className="text-sm font-bold text-[#111418] dark:text-white truncate">{activeLead.property.title}</p>
                        <p className="text-xs font-semibold text-primary dark:text-primary-dark mt-1">${activeLead.property.price.toLocaleString()}</p>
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
