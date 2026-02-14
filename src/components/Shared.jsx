import { TrendingUp, Calendar, MapPin, CreditCard, User, Layers } from 'lucide-react';

export const KpiCard = ({ title, value, subtext, icon }) => (
    <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 group">
        <div className="flex justify-between items-start mb-4">
            <div className="p-3 rounded-xl bg-slate-50 text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                {icon}
            </div>
            {/* Placeholder for trend */}
            <div className="text-xs font-semibold px-2 py-1 rounded-full flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-100">
                <TrendingUp size={12} />
                <span>+2.4%</span>
            </div>
        </div>

        <div className="space-y-1">
            <p className="text-sm font-medium uppercase tracking-wider text-slate-500">{title}</p>
            <h3 className="text-3xl font-semibold tracking-tight text-slate-900">{value}</h3>
        </div>

        {subtext && (
            <div className="mt-4 pt-4 border-t border-slate-100 text-sm font-medium flex items-center gap-2 text-slate-500">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                {subtext}
            </div>
        )}
    </div>
);

export const DonationTable = ({ donations }) => (
    <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-200">
                        <th className="px-6 py-4 font-semibold text-slate-500"><div className="flex items-center gap-2"><Calendar size={14} /> Dato</div></th>
                        <th className="px-6 py-4 font-semibold text-slate-500"><div className="flex items-center gap-2"><User size={14} /> Giver</div></th>
                        <th className="px-6 py-4 font-semibold text-slate-500"><div className="flex items-center gap-2"><MapPin size={14} /> Sted</div></th>
                        <th className="px-6 py-4 font-semibold text-slate-500 hidden sm:table-cell"><div className="flex items-center gap-2"><Layers size={14} /> Type</div></th>
                        <th className="px-6 py-4 font-semibold text-slate-500 hidden md:table-cell"><div className="flex items-center gap-2"><CreditCard size={14} /> Metode</div></th>
                        <th className="px-6 py-4 font-semibold text-slate-500 text-right">Beløp</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {donations.map((d, i) => (
                        <tr key={i} className="hover:bg-slate-50/80 transition-colors group">
                            <td className="px-6 py-4 whitespace-nowrap">
                                <div className="font-medium text-slate-900">{new Date(d.dato).toLocaleDateString()}</div>
                                <div className="text-xs text-slate-400">{new Date(d.dato).toLocaleTimeString()}</div>
                            </td>
                            <td className="px-6 py-4">
                                <span className={`font-medium ${d.giver ? 'text-slate-700' : 'text-slate-400 italic'}`}>
                                    {d.giver || 'Anonym'}
                                </span>
                            </td>
                            <td className="px-6 py-4">
                                <div className="font-medium text-slate-900">{d.fylkenavn || d.kommunenavn || ''}</div>
                                <div className="text-xs text-slate-500">{d.kommunenavn || d.fylkenavn || (d.kommuneid === '301' ? 'Oslo' : '')}</div>
                            </td>
                            <td className="px-6 py-4 hidden sm:table-cell">
                                <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200">
                                    {d.bidrag_type}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-slate-500 hidden md:table-cell">{d.betalingsmetode}</td>
                            <td className="px-6 py-4 text-right">
                                <span className="font-bold text-slate-900 tabular-nums text-base">
                                    {d.formatertbelop || `${d.belop} kr`}
                                </span>
                            </td>
                        </tr>
                    ))}
                    {donations.length === 0 && (
                        <tr>
                            <td colSpan="6" className="text-center py-16">
                                <div className="flex flex-col items-center justify-center text-slate-400">
                                    <div className="bg-slate-50 p-4 rounded-full mb-3">
                                        <Layers size={24} className="opacity-50" />
                                    </div>
                                    <p className="text-sm font-medium">Ingen data funnet</p>
                                </div>
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
);
