import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Lead } from '../types';
import { LeadStatus } from '../types';
import { Link } from 'react-router-dom';

interface SortableLeadItemProps {
    lead: Lead;
}

const SortableLeadItem: React.FC<SortableLeadItemProps> = ({ lead }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: lead.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.7 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
        zIndex: isDragging ? 50 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className={`bg-white dark:bg-surface-dark rounded-xl p-4 border border-[#f0f2f4] dark:border-transparent hover:shadow-xl dark:shadow-none hover:dark:bg-surface-high transition-colors group relative ${isDragging ? 'shadow-2xl ring-2 ring-primary dark:ring-primary-dark rotate-2 scale-105' : 'shadow-sm'}`}
        >
            <div className="flex flex-col gap-3">
                <div className="flex justify-between items-start">
                    {lead.stagnantDays && (
                        <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-bold px-2 py-1 rounded">
                            {lead.stagnantDays} Days Stagnant
                        </span>
                    )}
                    {lead.status === LeadStatus.VISIT_SCHEDULED && (
                        <span className="bg-primary/10 dark:bg-primary-dark/20 text-primary dark:text-primary-dark text-[10px] font-bold px-2 py-1 rounded">
                            {lead.nextFollowUp}
                        </span>
                    )}
                </div>
                <Link to={`/property/${lead.property.id}`} className="flex gap-3 pointer-events-none">
                    <div
                        className="w-16 h-16 bg-cover bg-center rounded-lg shrink-0 shadow-inner"
                        style={{ backgroundImage: `url("${lead.property.imageUrl}")` }}
                    />
                    <div className="flex flex-col overflow-hidden justify-center">
                        <p className="text-sm font-bold text-[#111418] dark:text-white truncate">{lead.property.title}</p>
                        <p className="text-xs font-semibold text-primary dark:text-primary-dark mt-1">${lead.property.price.toLocaleString()}</p>
                    </div>
                </Link>
                {lead.nextFollowUp && lead.status === LeadStatus.CALL_MADE && (
                    <div className="flex items-center gap-2 bg-[#f0f2f4] dark:bg-[#111418] p-2 rounded-lg">
                        <span className="material-symbols-outlined text-sm text-primary dark:text-primary-dark">history</span>
                        <p className="text-[10px] text-[#617589] dark:text-[#a9bad3] font-medium">Follow-up: {lead.nextFollowUp}</p>
                    </div>
                )}
                <div className="flex gap-2 pt-2 border-t border-[#f0f2f4] dark:border-[#2a343e]/50 mt-1">
                    <button className="flex-1 bg-primary dark:bg-gradient-to-br dark:from-primary-dark dark:to-primary-container text-white text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 hover:brightness-110 active:scale-95 transition-all shadow-sm">
                        <span className="material-symbols-outlined text-sm">phone</span> Call
                    </button>
                    <button className="flex-1 bg-[#f0f2f4] dark:bg-[#111418] text-[#111418] dark:text-white text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 hover:bg-gray-200 dark:hover:bg-surface-high active:scale-95 transition-all">
                        <span className="material-symbols-outlined text-sm">mail</span> Email
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SortableLeadItem;
