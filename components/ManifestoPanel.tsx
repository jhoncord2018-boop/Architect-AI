import React from 'react';
import { MANIFESTO_ITEMS } from '../constants';

export const ManifestoPanel: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto bg-slate-900 border-r border-slate-700 p-4 w-80 hidden lg:block text-slate-300">
      <div className="mb-8">
        <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
          <span className="text-2xl">🏛️</span> The Manifesto
        </h2>
        <p className="text-xs text-slate-400">
          Core philosophy of the Python Bot Architect. strictly enforced.
        </p>
      </div>

      <div className="space-y-6">
        {MANIFESTO_ITEMS.map((item, idx) => (
          <div key={idx} className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 shadow-sm hover:border-slate-600 transition-colors">
            <div className="flex items-center gap-3 mb-3 border-b border-slate-700 pb-2">
              {item.icon}
              <h3 className="font-semibold text-slate-200">{item.title}</h3>
            </div>
            <ul className="space-y-2">
              {item.rules.map((rule, rIdx) => (
                <li key={rIdx} className="text-sm flex items-start gap-2 text-slate-400">
                  <span className="text-slate-600 mt-1">•</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-yellow-900/20 border border-yellow-700/50 rounded text-xs text-yellow-500">
        <strong className="block mb-1">⚠️ Interaction Protocol</strong>
        Code generation is forbidden until the "Deep Dive" briefing is complete and the architecture is approved.
      </div>
    </div>
  );
};