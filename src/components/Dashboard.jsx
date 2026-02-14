import { useEffect, useState } from 'react';
import { fetchStats, fetchDonors } from '../services/api';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [statsData, donorsData] = await Promise.all([
                    fetchStats(),
                    fetchDonors()
                ]);
                setStats(statsData);
                setDonors(donorsData);
            } catch (error) {
                console.error('Failed to load dashboard data', error);
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    if (loading) {
        return (
            <div className="flex-center">
                <div className="pulse text-lg text-primary font-bold">Laster inn statistikk...</div>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Stats Grid */}
            <div className="stats-grid">
                <Card title="Innsamlet Beløp" value={`${stats?.totalAmount.toLocaleString()} kr`} icon="💰" highlight />
                <Card title="Antall Givere" value={stats?.totalDonors} icon="👥" />
                <Card title="Dager Igjen" value={stats?.remainingDays} icon="📅" />
                <Card title="Beste Region" value={stats?.topRegion} icon="🏆" />
            </div>

            {/* Recent Donors */}
            <section>
                <h2 className="h2 mb-4">Siste Givere</h2>
                <div className="card table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Giver</th>
                                <th>Type</th>
                                <th className="text-right">Beløp</th>
                            </tr>
                        </thead>
                        <tbody>
                            {donors.map((donor) => (
                                <tr key={donor.id}>
                                    <td className="font-bold">{donor.name}</td>
                                    <td className="text-muted">{donor.type}</td>
                                    <td className="text-right font-bold text-primary">
                                        {donor.amount.toLocaleString()} kr
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
};

const Card = ({ title, value, icon, highlight }) => (
    <div className={`card ${highlight ? 'highlight' : ''}`}>
        <div className="card-icon">{icon}</div>
        <div className="card-label">{title}</div>
        <div className="card-value">{value}</div>
    </div>
);

export default Dashboard;
