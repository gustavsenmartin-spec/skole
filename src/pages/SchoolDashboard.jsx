import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService'; // Use Storage Service
import { Search, MapPin, User, Building2, Filter, Trash2, AlertTriangle, X, Download, ChevronDown, FileText, FileSpreadsheet, Plus } from 'lucide-react';
import { exportToCSV, exportToPDF } from '../services/exportService';

const SchoolDashboard = () => {
    const navigate = useNavigate();
    const [schools, setSchools] = useState([]);
    const [lookups, setLookups] = useState(null);
    const [loading, setLoading] = useState(true);

    // Filters
    const [filters, setFilters] = useState({
        search: '',
        fylke_id: '',
        type_skole_id: '',
        status_id: ''
    });

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [schoolToDelete, setSchoolToDelete] = useState(null);

    // Export Dropdown State
    const [showExportMenu, setShowExportMenu] = useState(false);

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            const [schoolData, lookupData] = await Promise.all([
                storageService.getSchools(filters),
                storageService.getLookups()
            ]);
            setSchools(schoolData);
            setLookups(lookupData);
            setLoading(false);
        };
        init();
    }, [filters]); // Refetch when filters change

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const confirmDelete = (school, e) => {
        e.stopPropagation(); // Prevent row click
        setSchoolToDelete(school);
        setDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!schoolToDelete) return;

        await storageService.deleteSchool(schoolToDelete.skole_id);

        // Update list
        setSchools(schools.filter(s => s.skole_id !== schoolToDelete.skole_id));
        setDeleteModalOpen(false);
        setSchoolToDelete(null);
    };

    const handleExport = (type) => {
        const filename = `skoler_export_${new Date().toISOString().split('T')[0]}`;

        if (type === 'csv') {
            const headers = [
                { key: 'navn', label: 'Navn' },
                { key: 'bedriftsnummer', label: 'Org.nr' },
                { key: 'type_skole_navn', label: 'Type' },
                { key: 'telefon', label: 'Telefon' },
                { key: 'epost', label: 'E-post' },
                { key: 'adresse', label: 'Adresse' },
                { key: 'fylke_navn', label: 'Fylke' },
                { key: 'kommune_navn', label: 'Kommune' },
                { key: 'antall_elever', label: 'Antall Elever' },
                { key: 'status_id', label: 'Status' },
                { key: 'ansvarlig_navn', label: 'Ansvarlig' }
            ];
            const data = schools.map(s => ({
                ...s,
                status_id: s.status_obj?.navn || s.status_id
            }));
            exportToCSV(data, filename, headers);
        } else if (type === 'pdf') {
            const columns = [
                { header: 'Navn', dataKey: 'navn' },
                { header: 'Org.nr', dataKey: 'bedriftsnummer' },
                { header: 'Type', dataKey: 'type_skole_navn' },
                { header: 'E-post', dataKey: 'epost' },
                { header: 'Telefon', dataKey: 'telefon' },
                { header: 'Kommune', dataKey: 'kommune_navn' },
                { header: 'Status', dataKey: 'status_navn' }
            ];
            const data = schools.map(s => ({
                ...s,
                status_navn: s.status_obj?.navn || s.status_id
            }));
            exportToPDF(data, filename, 'Oversikt Skoler', columns);
        }
        setShowExportMenu(false);
    };

    return (
        <div className="container mx-auto pb-12 max-w-7xl animate-fade-in">
            {/* Header & Stats */}
            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 mb-2">Skoleoversikt ({schools.length})</h1>
                    <div className="flex items-center gap-4 mb-4">
                        <button
                            onClick={() => navigate('/crm/skoler/ny')}
                            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all shadow-sm hover:scale-105 active:scale-95"
                        >
                            <Plus size={16} />
                            Ny Skole
                        </button>
                    </div>
                    <p className="text-slate-500">Administrer skoler og kontaktpersoner for TV-aksjonen.</p>
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-all shadow-sm"
                        >
                            <Download size={18} />
                            Eksport
                            <ChevronDown size={16} className={`transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
                        </button>
                        {showExportMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-20 animate-fade-in-up">
                                <button
                                    onClick={() => handleExport('csv')}
                                    className="flex items-center gap-3 w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                >
                                    <FileSpreadsheet size={16} className="text-emerald-600" />
                                    Eksporter til CSV
                                </button>
                                <button
                                    onClick={() => handleExport('pdf')}
                                    className="flex items-center gap-3 w-full px-4 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                                >
                                    <FileText size={16} className="text-red-600" />
                                    Eksporter til PDF
                                </button>
                            </div>
                        )}
                        {showExportMenu && (
                            <div className="fixed inset-0 z-10" onClick={() => setShowExportMenu(false)} />
                        )}
                    </div>
                </div>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-8 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative col-span-2">
                    <input
                        type="text"
                        placeholder="Søk etter skole..."
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-50/50 transition-all"
                        value={filters.search}
                        onChange={(e) => handleFilterChange('search', e.target.value)}
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                </div>

                <div className="relative">
                    <select
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-50/50 transition-all appearance-none"
                        value={filters.fylke_id}
                        onChange={(e) => handleFilterChange('fylke_id', e.target.value)}
                    >
                        <option value="">Alle Fylker</option>
                        {lookups?.fylker.map(f => <option key={f.id} value={f.id}>{f.navn}</option>)}
                    </select>
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                </div>

                <div className="relative">
                    <select
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-50/50 transition-all appearance-none"
                        value={filters.type_skole_id}
                        onChange={(e) => handleFilterChange('type_skole_id', e.target.value)}
                    >
                        <option value="">Alle Typer</option>
                        {lookups?.type_skole.map(t => <option key={t.id} value={t.id}>{t.navn}</option>)}
                    </select>
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                </div>

                <div className="relative">
                    <select
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-50/50 transition-all appearance-none"
                        value={filters.status_id}
                        onChange={(e) => handleFilterChange('status_id', e.target.value)}
                    >
                        <option value="">Alle Statuser</option>
                        {lookups?.status.map(s => <option key={s.id} value={s.id}>{s.navn}</option>)}
                    </select>
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                </div>
            </div>

            {/* Data Grid */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left" border={0} cellSpacing={10}>
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        <tr>
                            <th className="px-6 py-6">Skole / Bedriftsnr</th>
                            <th className="px-6 py-6">Kontaktinfo</th>
                            <th className="px-6 py-6">Fylke</th>
                            <th className="px-6 py-6">Kommune</th>
                            <th className="px-6 py-6">Adresse</th>
                            <th className="px-6 py-6">Status</th>
                            <th className="px-6 py-6">Ansvarlig</th>
                            <th className="px-6 py-6 w-10"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-6 py-6"><div className="h-4 bg-slate-200 rounded w-3/4"></div></td>
                                    <td className="px-6 py-6"><div className="h-4 bg-slate-200 rounded w-1/2 mb-2"></div><div className="h-3 bg-slate-100 rounded w-1/3"></div></td>
                                    <td className="px-6 py-6"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
                                    <td className="px-6 py-6"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
                                    <td className="px-6 py-6"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
                                    <td className="px-6 py-6"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
                                    <td className="px-6 py-6"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
                                </tr>
                            ))
                        ) : (
                            schools.map(school => (
                                <tr
                                    key={school.skole_id}
                                    onClick={() => navigate(`/crm/skoler/${school.skole_id}`)}
                                    className="hover:bg-slate-50/80 cursor-pointer transition-colors group border-b border-slate-200 last:border-0"
                                >
                                    <td className="px-6 py-6 whitespace-nowrap">
                                        <div className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">{school.navn}</div>
                                        <div className="text-xs text-slate-400 font-mono mt-0.5 max-w-[120px] truncate">{school.bedriftsnummer}</div>
                                    </td>
                                    <td className="px-6 py-6 whitespace-nowrap">
                                        <div className="text-sm text-slate-600">{school.telefon}</div>
                                        <div className="text-xs text-slate-400 truncate max-w-[150px]">{school.epost}</div>
                                    </td>
                                    <td className="px-6 py-6 whitespace-nowrap">
                                        <div className="text-sm text-slate-700">{school.fylke_navn}</div>
                                    </td>
                                    <td className="px-6 py-6 whitespace-nowrap">
                                        <div className="text-sm text-slate-700">{school?.kommune_navn || 'Ukjent'}</div>
                                    </td>
                                    <td className="px-6 py-6 whitespace-nowrap">
                                        <div className="text-sm text-slate-500 truncate max-w-[200px]" title={school.adresse}>{school.adresse}</div>
                                    </td>
                                    <td className="px-6 py-6 whitespace-nowrap">
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(school.status_id)}`}>
                                            {school.status_obj?.navn || school.status_id}
                                        </span>
                                    </td>
                                    <td className="px-6 py-6 whitespace-nowrap">
                                        <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700" onClick={(e) => e.stopPropagation()}>
                                            <User size={14} className="text-slate-400" />
                                            <select
                                                className="bg-transparent border-none focus:ring-0 cursor-pointer hover:bg-slate-100 rounded text-sm py-1 pl-1 pr-6 truncate max-w-[150px]"
                                                value={school.ansvarlig_tva_id || ''}
                                                onChange={async (e) => {
                                                    const newValue = e.target.value;
                                                    // Optimistic update
                                                    setSchools(prev => prev.map(s =>
                                                        s.skole_id === school.skole_id
                                                            ? { ...s, ansvarlig_tva_id: newValue, ansvarlig_navn: lookups.ansvarlig_tva.find(a => a.id === newValue)?.navn }
                                                            : s
                                                    ));

                                                    try {
                                                        await storageService.updateSchoolAnsvarlig(school.skole_id, newValue);
                                                    } catch (error) {
                                                        console.error("Failed to update responsible:", error);
                                                        // Revert on error could be added here
                                                    }
                                                }}
                                            >
                                                <option value="">Ikke satt</option>
                                                {lookups?.ansvarlig_tva.map(ansvarlig => (
                                                    <option key={ansvarlig.id} value={ansvarlig.id}>
                                                        {ansvarlig.navn}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 whitespace-nowrap text-right">
                                        <button
                                            onClick={(e) => confirmDelete(school, e)}
                                            className="text-slate-400 hover:text-red-600 transition-colors p-2 -my-2 -mr-2 rounded-full hover:bg-red-50"
                                            title="Slett skole"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
                {!loading && schools.length === 0 && (
                    <div className="p-12 text-center text-slate-500">
                        <X size={48} className="mx-auto text-slate-300 mb-4" />
                        Ingen skoler funnet med de valgte filtrene.
                    </div>
                )}
            </div>

            {deleteModalOpen && (
                <div className="fixed inset-0 bg-navy-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                                <AlertTriangle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-navy-900 mb-2">Slett skole?</h3>
                            <p className="text-slate-500 mb-6">
                                Er du sikker på at du vil slette <strong>{schoolToDelete?.navn}</strong>?
                                Dette kan ikke angres, og all historikk vil bli borte.
                            </p>
                            <div className="flex gap-4 justify-center">
                                <button
                                    onClick={() => setDeleteModalOpen(false)}
                                    className="px-6 py-2.5 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                                >
                                    Avbryt
                                </button>
                                <button
                                    onClick={handleDelete}
                                    className="px-6 py-2.5 rounded-xl font-bold bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-600/20 transition-all hover:scale-105"
                                >
                                    Slett skole
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Helper for status colors
const getStatusColor = (statusId) => {
    switch (statusId) {
        case 'NY': return 'bg-blue-50 text-blue-700 border-blue-100';
        case 'KONTAKTET': return 'bg-amber-50 text-amber-700 border-amber-100';
        case 'DELTAKER': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
        case 'IKKE_INT': return 'bg-rose-50 text-rose-700 border-rose-100';
        default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
};

export default SchoolDashboard;
