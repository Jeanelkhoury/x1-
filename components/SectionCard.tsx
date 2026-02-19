
import React from 'react';

interface SectionCardProps {
  title: string;
  icon: string;
  children: React.ReactNode;
  accent?: boolean;
}

export const SectionCard: React.FC<SectionCardProps> = ({ title, icon, children, accent }) => {
  return (
    <section className={`rounded-xl border border-slate-800 bg-slate-900/50 p-6 shadow-sm ${accent ? 'border-l-4 border-l-primary' : ''}`}>
      <div className="mb-6 flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">{icon}</span>
        <h2 className="text-lg font-semibold tracking-tight text-slate-100">{title}</h2>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {children}
      </div>
    </section>
  );
};
