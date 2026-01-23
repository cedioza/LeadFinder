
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
        opacity: isDragging ? 0.5 : 1,
        cursor: 'grab',
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="bg-white dark:bg-slate-900 rounded-xl p-4 shadow-sm border border-[#dbe0e6] dark:border-slate-800 hover:shadow-md transition-all group relative"
        >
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
                <Link to={`/property/${lead.property.id}`} className="flex gap-3 pointer-events-none">
                    <div
                        className="w-16 h-16 bg-cover bg-center rounded-lg shrink-0"
                        style={{ backgroundImage: `url("${lead.property.imageUrl}")` }}
                    />
                    <div className="flex flex-col overflow-hidden">
                        <p className="text-sm font-bold text-[#111418] dark:text-white truncate">{lead.property.title}</p>
                        <p className="text-xs text-[#617589] mt-1">${lead.property.price.toLocaleString()}</p>
                    </div>
                </Link>
                {lead.nextFollowUp && lead.status === LeadStatus.CALL_MADE && (
                    <div className="flex items-center gap-2 bg-background-light dark:bg-slate-800 p-2 rounded-lg">
                        <span className="material-symbols-outlined text-sm text-primary">history</span>
                        <p className="text-[10px] text-[#617589] font-medium">Follow-up: {lead.nextFollowUp}</p>
                    </div>
                )}
                <div className="flex gap-2 pt-2">
                    <button className="flex-1 bg-primary text-white text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 hover:brightness-110 active:scale-95 transition-all">
                        <span className="material-symbols-outlined text-sm">phone</span> Call
                    </button>
                    <button className="flex-1 bg-background-light dark:bg-slate-800 text-[#111418] dark:text-white text-[11px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 hover:bg-gray-200 dark:hover:bg-slate-700 active:scale-95 transition-all">
                        <span className="material-symbols-outlined text-sm">mail</span> Email
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SortableLeadItem;
