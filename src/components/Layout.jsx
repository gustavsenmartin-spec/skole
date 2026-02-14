import { useState, useEffect } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { pingApi } from '../services/api';

const Layout = ({ children }) => {
    const {
        autoRefresh, setAutoRefresh,
        lastUpdated, triggerRefresh
    } = useDashboard();

    const [apiStatus, setApiStatus] = useState('checking'); // checking, ok, error
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        // Initial Ping
        const checkApi = async () => {
            try {
                await pingApi();
                setApiStatus('ok');
                setErrorMessage(''); // Clear error message on success
            } catch (err) {
                console.error("Ping failed:", err);
                setApiStatus('error');
                setErrorMessage(err.message);
            }
        };
        checkApi();
    }, []);

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 text-slate-800">
            {/* Modern Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
                <div className="container h-16 flex items-center justify-between">
                    <div className="flex items-center gap-6">
                        <div
                            className="text-xl font-black tracking-tight text-slate-900 cursor-pointer flex items-center gap-2"
                            onClick={() => window.location.reload()}
                        >
                            <span className="text-2xl">🟧</span>
                            <span>Giverstafett</span>
                        </div>

                        {/* Status Badge - Subtle */}
                        <div
                            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${apiStatus === 'ok' ? 'bg-emerald-50 text-emerald-700' :
                                    apiStatus === 'error' ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'
                                }`}
                            title={errorMessage || 'API Status'}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${apiStatus === 'ok' ? 'bg-emerald-500' :
                                    apiStatus === 'error' ? 'bg-rose-500' : 'bg-slate-400'
                                }`}></span>
                            {apiStatus === 'ok' ? 'Online' : apiStatus === 'error' ? 'Offline' : '...'}
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="text-xs font-medium text-slate-400 hidden sm:block">
                            Oppdatert: {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>

                        <div className="flex items-center gap-3 pl-6 border-l border-slate-200">
                            <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors select-none">
                                <input
                                    type="checkbox"
                                    checked={autoRefresh}
                                    onChange={(e) => setAutoRefresh(e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-navy-600 focus:ring-navy-500"
                                />
                                <span className="hidden sm:inline">Auto-refresh</span>
                            </label>

                            <button
                                onClick={triggerRefresh}
                                className="btn btn-primary py-1.5 px-4 text-sm h-9 shadow-none hover:shadow-md"
                            >
                                Oppdater
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container flex-grow py-8">
                {children}
            </main>

            <footer className="py-8 text-center text-slate-400 text-sm">
                <p>&copy; 2026 TV-aksjonen &bull; Giverstafett Dashboard</p>
            </footer>
        </div>
    );
};

export default Layout;
