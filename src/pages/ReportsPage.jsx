import { BarChart3, TrendingUp, PieChart } from 'lucide-react';

const ReportsPage = () => {
    return (
        <div className="container mx-auto max-w-7xl animate-fade-in">
            <h1 className="text-3xl font-bold text-navy-900 mb-2">Rapporter</h1>
            <p className="text-slate-500 mb-8">Statistikk og innsikt</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="bg-emerald-100 p-3 rounded-lg text-emerald-700">
                            <TrendingUp size={24} />
                        </div>
                        <div>
                            <div className="text-sm font-bold text-slate-500 uppercase">Innsamlet totalt</div>
                            <div className="text-2xl font-bold text-navy-900">2.4M kr</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="bg-blue-100 p-3 rounded-lg text-blue-700">
                            <BarChart3 size={24} />
                        </div>
                        <div>
                            <div className="text-sm font-bold text-slate-500 uppercase">Deltakelse i år</div>
                            <div className="text-2xl font-bold text-navy-900">85%</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-200 text-center">
                <p className="text-slate-400">Flere rapporter kommer snart...</p>
            </div>
        </div>
    );
};

export default ReportsPage;
