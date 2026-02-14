import { createContext, useState, useContext, useEffect } from 'react';

const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
    // Refresh Logic
    const [autoRefresh, setAutoRefresh] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0); // Increment to force re-fetch
    const [lastUpdated, setLastUpdated] = useState(new Date());

    // Auto-refresh interval (60s)
    useEffect(() => {
        let interval;
        if (autoRefresh) {
            interval = setInterval(() => {
                handleRefresh();
            }, 60000);
        }
        return () => clearInterval(interval);
    }, [autoRefresh]);

    const handleRefresh = () => {
        setRefreshTrigger(prev => prev + 1);
        setLastUpdated(new Date());
    };

    const value = {
        autoRefresh,
        setAutoRefresh,
        refreshTrigger,
        lastUpdated,
        triggerRefresh: handleRefresh
    };

    return (
        <DashboardContext.Provider value={value}>
            {children}
        </DashboardContext.Provider>
    );
};

export const useDashboard = () => useContext(DashboardContext);
