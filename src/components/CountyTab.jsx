import { useEffect, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { getTopBidragByFylke } from '../services/api';
import { geoService } from '../services/geoService';
import { KpiCard, DonationTable } from './Shared';
import { Map, MapPin, BarChart3, Building2, AlertCircle, List, ChevronDown } from 'lucide-react';

const CountyTab = () => {
    const { refreshTrigger } = useDashboard();
    const [fylkesnummer, setFylkesnummer] = useState('');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [sortBy, setSortBy] = useState('price'); // price, date

    // New state for dropdown
    const [counties, setCounties] = useState([]);
    const [loadingCounties, setLoadingCounties] = useState(false);

    // Fetch list of counties on mount
    useEffect(() => {
        const fetchCounties = async () => {
            setLoadingCounties(true);
            try {
                const result = await geoService.getCounties();
                // Map GeoNorge format (fylkesnummer, fylkesnavn) to standard format if needed, or use as is.
                // The dropdown expects fylkesnummer and fylkenavn (based on previous code).
                // GeoNorge returns: fylkesnummer, fylkesnavn (note the 's' in fylkesnavn if using exact API, but let's check what I wrote in service)
                // My service returns raw API data: fylkesnummer, fylkesnavn.
                // The Tab component used `fylkenavn` previously. I should adjust the map.
                setCounties(result.map(f => ({ ...f, fylkenavn: f.fylkesnavn })));
            } catch (err) {
                console.error("Failed to fetch counties", err);
            } finally {
                setLoadingCounties(false);
            }
        };
        fetchCounties();
    }, []);

    useEffect(() => {
        if (!fylkesnummer) return;

        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const params = {
                    orderby: sortBy,
                };
                const result = await getTopBidragByFylke(fylkesnummer, params);
                if (result.error) throw new Error(result.error);
                setData(result);
            } catch (err) {
                setError(err.message);
                setData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [fylkesnummer, sortBy, refreshTrigger]);

    return (
        <div className="container mx-auto pb-12">
            {/* Controls */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8 flex flex-wrap gap-6 items-end">
                <div className="flex-1 min-w-[240px]">
                    <label className="block text-sm font-bold text-slate-700 mb-2">Velg Fylke</label>
                    <div className="relative">
                        <select
                            className="form-select w-full appearance-none cursor-pointer bg-slate-50 border-slate-200 hover:border-navy-300 focus:border-navy-500 focus:ring-2 focus:ring-navy-100 transition-all rounded-xl py-3 px-4 font-medium text-slate-700"
                            value={fylkesnummer}
                            onChange={(e) => setFylkesnummer(e.target.value)}
                            disabled={loadingCounties}
                        >
                            <option value="">-- Velg et fylke --</option>
                            {counties.map((fylke) => (
                                <option key={fylke.fylkesnummer} value={fylke.fylkesnummer}>
                                    {fylke.fylkesnavn}
                                </option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                            <span className="text-xs">▼</span>
                        </div>
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Sortering</label>
                    <select
                        className="form-select w-48 bg-slate-50 border-slate-200 hover:border-navy-300 focus:border-navy-500 focus:ring-2 focus:ring-navy-100 transition-all rounded-xl py-3 px-4 font-medium text-slate-700"
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                    >
                        <option value="price">Høyeste beløp</option>
                        <option value="date">Nyeste</option>
                    </select>
                </div>
            </div>

            {!fylkesnummer && (
                <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200">
                    <div className="flex justify-center mb-4 text-slate-200">
                        <Map size={64} />
                    </div>
                    <p className="text-xl text-slate-400 font-medium">Velg et fylke for å se statistikk.</p>
                </div>
            )}

            {loading && (
                <div className="flex justify-center p-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-900"></div>
                </div>
            )}

            {error && <div className="p-8 text-center text-rose-600 bg-rose-50 rounded-xl border border-rose-100 flex flex-col items-center gap-2"><AlertCircle size={24} /> Feil: {error}</div>}

            {data && (
                <div className="animate-fade-in space-y-10">
                    {/* Bento Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2">
                            <KpiCard
                                title="Totalt i fylket"
                                value={data.formaterttotal || `${data.total} kr`}
                                variant="navy"
                                icon={<MapPin size={32} />}
                            />
                        </div>
                        <div className="space-y-6">
                            <KpiCard title="Snittbeløp" value={data.snittbelop} variant="blue" icon={<BarChart3 size={24} />} />
                            {data.bidrag?.[0]?.fylkenavn && (
                                <div className="bg-beige-100 p-6 rounded-2xl border border-beige-200 flex items-center gap-4">
                                    <div className="text-2xl text-navy-700 bg-white p-3 rounded-xl shadow-sm"><Building2 size={24} /></div>
                                    <div>
                                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Valgt Fylke</div>
                                        <div className="text-lg font-bold text-navy-900 leading-tight">{data.bidrag[0].fylkenavn}</div>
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
                            <h2 className="text-xl font-bold text-navy-900">
                                {sortBy === 'price' ? 'Topp 10 i fylket' : 'Siste 10 i fylket'}
                            </h2>
                        </div>
                        <DonationTable donations={data.bidrag || []} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default CountyTab;
