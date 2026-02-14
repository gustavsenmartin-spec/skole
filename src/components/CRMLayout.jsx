import { Link, useLocation, Outlet } from 'react-router-dom';
import {
    LayoutDashboard, School, Users, Settings, LogOut,
    ChevronRight, BookOpen, BarChart3
} from 'lucide-react';

const CRMLayout = () => {
    const location = useLocation();

    // CRM Navigation Items
    const navItems = [
        { path: '/crm/skoler', label: 'Skoler', icon: <School size={20} /> },
        { path: '/crm/kontakter', label: 'Kontaktpersoner', icon: <Users size={20} /> },
        { path: '/crm/rapporter', label: 'Rapporter', icon: <BarChart3 size={20} /> },
        { path: '/crm/innstillinger', label: 'Innstillinger', icon: <Settings size={20} /> },
    ];

    const isActive = (path) => location.pathname.startsWith(path);

    return (
        <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
            {/* Sidebar */}
            <aside className="w-64 bg-navy-900 text-slate-300 flex flex-col shadow-xl z-20">
                {/* Brand */}
                <div className="p-6 border-b border-navy-800">
                    <div className="flex items-center gap-3 text-white">
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg leading-none">Skole CRM</h1>
                            <span className="text-xs text-slate-400">TV-aksjonen</span>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-6 px-3 space-y-1">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all group ${isActive(item.path)
                                    ? 'bg-blue-600/10 text-white shadow-inner font-medium'
                                    : 'hover:bg-navy-800 hover:text-white'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                {item.icon}
                                <span>{item.label}</span>
                            </div>
                            {isActive(item.path) && <ChevronRight size={16} className="text-blue-500" />}
                        </Link>
                    ))}
                </nav>

                {/* Footer / Back to Main App */}
                <div className="p-4 border-t border-navy-800">
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-navy-800 hover:text-white transition-colors"
                    >
                        <LogOut size={20} />
                        <span>Tilbake til Oversikt</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                {/* Top Bar (Optional, can be used for search/user profile) */}
                <header className="bg-white border-b border-slate-200 h-16 flex items-center justify-between px-8">
                    <div className="text-sm text-slate-500">
                        Logget inn som <span className="font-bold text-navy-900">Martin TVA</span>
                    </div>
                    {/* Breadcrumbs or other header items can go here */}
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default CRMLayout;
