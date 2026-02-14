import { useEffect, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { getTopBidrag } from '../services/api';
import { KpiCard, DonationTable } from './Shared';
import { Coins, BarChart3, Trophy } from 'lucide-react';

const TopDonationsTab = () => {
    const { refreshTrigger } = useDashboard();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            setError(null);
            try {
                const params = {
                    orderby: 'price',
                };
                const result = await getTopBidrag(params);

                if (result.error) throw new Error(result.error);

                // Client-side sort fallback just in case
                if (result.bidrag) {
                    result.bidrag.sort((a, b) => b.belop - a.belop);
                }

                setData(result);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [refreshTrigger]);

    if (loading) return <div className="p-8 text-center animate-pulse">Laster toppliste...</div>;
    if (error) return <div className="p-8 text-center text-red-600">Feil: {error}</div>;
    if (!data) return null;

    return (
        <div className="container mx-auto pb-12 max-w-7xl">
            {/* Bento Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {/* Hero Card - Spans 2 cols */}
                <div className="md:col-span-2">
                    <KpiCard
                        title="Totalt Innsamlet"
                        value={data.formaterttotal || `${data.total} kr`}
                        variant="navy"
                        icon={<Coins size={32} />}
                    />
                </div>

                {/* Secondary Card */}
                <div>
                    <KpiCard
                        title="Snittbeløp"
                        value={data.snittbelop}
                        variant="blue"
                        icon={<BarChart3 size={32} />}
                    />
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center gap-3 px-1 mb-2">
                    <div className="p-2 bg-navy-100 rounded-lg text-navy-700">
                        <Trophy size={20} />
                    </div>
                    <h2 className="text-xl font-bold text-navy-900">Topp 10 Bidrag</h2>
                </div>
                <DonationTable donations={data.bidrag || []} />
            </div>
        </div>
    );
};

export default TopDonationsTab;
