
import { useEffect, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { getByKommune, getAllByKommune } from '../services/api';
import { KpiCard, DonationTable } from './Shared';
import { Search, Building2, Coins, BarChart3, AlertCircle, List, Map } from 'lucide-react';

const MunicipalityTab = () => {
    const { refreshTrigger } = useDashboard();

    // Specific Municipality State
    const [kommuneId, setKommuneId] = useState('');
    const [kommuneData, setKommuneData] = useState(null);
    const [kLoading, setKLoading] = useState(false);
    const [kError, setKError] = useState(null);

    // All Municipalities List State
    const [allList, setAllList] = useState(null);
    const [allLoading, setAllLoading] = useState(false);

    // Autocomplete State
    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);

    // Fetch Specific Municipality
    useEffect(() => {
        if (!kommuneId) return;

        const fetchKommune = async () => {
            setKLoading(true);
            setKError(null);
            try {
                // 1. Fetch Municipality Totals (Totals work fine)
                const params = {
                    orderby: 'price',
                    pagesize: 10,
                };
                const totalResult = await getByKommune(kommuneId, params);
                if (totalResult.error) throw new Error(totalResult.error);

                // 2. WORKAROUND for Top List:
                // GetByKommune returns empty 'bidrag' list.
                // We will fetch the County's top list and filter it client-side for this municipality.

                // Find county ID from the 'allList' if available, or try to derive it/fetch it
                let fylkeId = null;
                if (allList) {
                    const kommuneObj = allList.find(k => k.kommuneid === kommuneId);
                    if (kommuneObj) fylkeId = kommuneObj.fylkesnummer;
                }

                let topDonations = [];
                if (fylkeId) {
                    // Fetch top 100 from county to increase chance of finding municipality donations
                    // Note: This is a best-effort workaround. If municipality isn't in top 100 of county, list might be empty.
                    const countyParams = {
                        orderby: 'price',
                        pagesize: 100
                    };
                    const countyResult = await import('../services/api').then(m => m.getTopBidragByFylke(fylkeId, countyParams));

                    if (countyResult.bidrag) {
                        topDonations = countyResult.bidrag
                            .filter(d => d.kommuneid === kommuneId)
                            .slice(0, 10); // Keep top 10
                    }
                }

                // Combine results
                setKommuneData({
                    ...totalResult,
                    bidrag: topDonations.length > 0 ? topDonations : [] // Use filtered list
                });

            } catch (err) {
                setKError(err.message);
            } finally {
                setKLoading(false);
            }
        };
        fetchKommune();
    }, [kommuneId, refreshTrigger, allList]);

    // Fetch All Municipalities Top List
    useEffect(() => {
        const fetchAll = async () => {
            setAllLoading(true);
            try {
                const params = {
                    orderby: 'price', // Default sort by total amount
                };
                const result = await getAllByKommune(params);
                if (!result.error) {
                    // The API returns 'bidrag' array for this endpoint too, but typically contains aggregated data per kommune
                    // Adjusting based on expected response structure for "GetAllByKommune"
                    setAllList(result.bidrag || []);
                }
            } catch (err) {
                console.error("Failed to fetch all municipalities", err);
            } finally {
                setAllLoading(false);
            }
        };
        fetchAll();
    }, [refreshTrigger]);

    return (
        <div className="container mx-auto space-y-12">

            {/* 1. Specific Municipality Search */}
            <section className="mb-12">
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-8 relative z-20">
                    <h2 className="text-xl font-bold mb-4 text-navy-900">Søk på Kommune</h2>
                    <div className="relative max-w-2xl">
                        <input
                            type="text"
                            placeholder="Begynn å skrive kommunenavn..."
                            className="w-full pl-5 pr-12 py-4 text-lg rounded-xl border border-slate-200 focus:border-navy-500 focus:ring-4 focus:ring-navy-50/50 transition-all shadow-sm"
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setShowDropdown(true);
                                if (e.target.value === '') setKommuneId('');
                            }}
                            onFocus={() => setShowDropdown(true)}
                            onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                        />
                        <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400">
                            <Search size={24} />
                        </div>

                        {/* Autocomplete Dropdown */}
                        {showDropdown && searchTerm && (
                            <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-slate-100 rounded-xl shadow-xl max-h-80 overflow-y-auto z-30 divide-y divide-slate-50">
                                {allList
                                    ?.filter(k => k.kommunenavn.toLowerCase().includes(searchTerm.toLowerCase()))
                                    .slice(0, 50)
                                    .map(k => (
                                        <div
                                            key={k.kommuneid}
                                            className="px-6 py-3 hover:bg-slate-50 cursor-pointer flex justify-between items-center group transition-colors"
                                            onClick={() => {
                                                setKommuneId(k.kommuneid);
                                                setSearchTerm(k.kommunenavn);
                                                setShowDropdown(false);
                                            }}
                                        >
                                            <span className="font-semibold text-slate-700 group-hover:text-navy-700">{k.kommunenavn}</span>
                                            <span className="text-sm text-slate-400">{k.fylkenavn}</span>
                                        </div>
                                    ))}
                                {allList?.filter(k => k.kommunenavn.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
                                    <div className="px-6 py-4 text-slate-400 text-sm">Ingen treff funnet</div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {kLoading && <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-navy-900"></div></div>}
                {kError && <div className="p-6 text-rose-600 bg-rose-50 rounded-xl border border-rose-100 flex items-center gap-2"><AlertCircle size={20} /> Feil: {kError}</div>}

                {kommuneData && (
                    <div className="animate-fade-in space-y-10">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-2">
                                <KpiCard
                                    title="Totalt Innsamlet"
                                    value={kommuneData.formaterttotal}
                                    variant="navy"
                                    icon={<Coins size={32} />}
                                />
                            </div>
                            <div className="space-y-6">
                                <KpiCard title="Snittbeløp" value={kommuneData.snittbelop} variant="blue" icon={<BarChart3 size={24} />} />
                                {kommuneData.bidrag?.[0]?.kommunenavn && (
                                    <div className="bg-beige-100 p-6 rounded-2xl border border-beige-200 flex items-center gap-4">
                                        <div className="text-2xl text-navy-700 bg-white p-3 rounded-xl shadow-sm"><Building2 size={24} /></div>
                                        <div>
                                            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Valgt Kommune</div>
                                            <div className="text-lg font-bold text-navy-900 leading-tight">{kommuneData.bidrag[0].kommunenavn}</div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3 px-1 mb-2">
                                <div className="p-2 bg-navy-100 rounded-lg text-navy-700">
                                    <List size={20} />
                                </div>
                                <h2 className="text-xl font-bold text-navy-900">Topp 10 bidrag i kommunen</h2>
                            </div>
                            <DonationTable donations={kommuneData.bidrag || []} />
                        </div>
                    </div>
                )}
            </section>

            {/* 2. Top List All Municipalities */}
            <section className="border-t border-slate-200 pt-10">
                <div className="flex items-center gap-3 px-1 mb-6">
                    <div className="p-2 bg-slate-100 rounded-lg text-slate-700">
                        <Map size={20} />
                    </div>
                    <h2 className="text-xl font-bold text-navy-900">Alle Kommuner</h2>
                </div>
                {allLoading && <div className="flex justify-center p-12"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-navy-900"></div></div>}

                {allList && (
                    <div className="table-container bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
                        <table className="table w-full">
                            <thead>
                                <tr className="bg-slate-50 border-b border-slate-200">
                                    <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">ID</th>
                                    <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Kommune</th>
                                    <th className="px-6 py-4 text-left font-bold text-slate-500 uppercase tracking-wider text-xs">Fylke</th>
                                    <th className="px-6 py-4 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Totalt</th>
                                    <th className="px-6 py-4 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Snitt</th>
                                    <th className="px-6 py-4 text-right font-bold text-slate-500 uppercase tracking-wider text-xs">Antall</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {allList.map((k, i) => (
                                    <tr
                                        key={i}
                                        onClick={() => {
                                            setKommuneId(k.kommuneid);
                                            setSearchTerm(k.kommunenavn);
                                            window.scrollTo({ top: 0, behavior: 'smooth' });
                                        }}
                                        className="cursor-pointer hover:bg-slate-50 transition-colors group"
                                        title="Klikk for å se detaljer"
                                    >
                                        <td className="px-6 py-4 text-slate-400 font-mono text-xs">{k.kommuneid}</td>
                                        <td className="px-6 py-4 font-semibold text-slate-700 group-hover:text-navy-700">{k.kommunenavn}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{k.fylkenavn}</td>
                                        <td className="px-6 py-4 text-right font-bold text-navy-900 tabular-nums">{k.formaterttotal || k.formatertbelop || (k.total ? k.total.toLocaleString('nb-NO') + ',-' : k.belop ? k.belop.toLocaleString('nb-NO') + ',-' : '-')}</td>
                                        <td className="px-6 py-4 text-right text-sm text-slate-600 tabular-nums">{k.snittbelop || '-'}</td>
                                        <td className="px-6 py-4 text-right text-sm text-slate-600 tabular-nums">{k.antall || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
};

export default MunicipalityTab;
