import { useEffect, useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { getTopBidrag } from '../services/api';
import { KpiCard, DonationTable } from './Shared';
import { Sigma, BarChart3, Clock } from 'lucide-react';

const LatestDonationsTab = () => {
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
                    orderby: 'date',
                };
                const result = await getTopBidrag(params);

                if (result.error) throw new Error(result.error);

                // Client-side sort fallback for date
                if (result.bidrag) {
                    result.bidrag.sort((a, b) => new Date(b.dato) - new Date(a.dato));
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

    if (loading) return <div className="p-8 text-center animate-pulse">Laster siste bidrag...</div>;
    if (error) return <div className="p-8 text-center text-red-600">Feil: {error}</div>;
    if (!data) return null;

    return (
        <div className="container mx-auto pb-12 max-w-7xl">

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <div className="md:col-span-2">
                    <KpiCard
                        title="Totalt (i utvalg)"
                        value={data.formaterttotal || `${data.total} kr`}
                        variant="navy"
                        icon={<Sigma size={32} />}
                    />
                </div>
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
                        <Clock size={20} />
                    </div>
                    <h2 className="text-xl font-bold text-navy-900">Siste 10 Bidrag</h2>
                </div>
                <DonationTable donations={data.bidrag || []} />
            </div>
        </div>
    );
};

export default LatestDonationsTab;
