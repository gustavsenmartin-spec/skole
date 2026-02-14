import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { Search, MapPin, Building2, Filter, Mail, Phone, School, User, Edit, Trash2, AlertTriangle, X, Download, ChevronDown, FileSpreadsheet, FileText } from 'lucide-react'; // Import Edit, Trash2, etc
import ContactModal from '../components/ContactModal';
import { exportToCSV, exportToPDF } from '../services/exportService';

const ContactsPage = () => {
    const navigate = useNavigate();
    const [contacts, setContacts] = useState([]);
    const [lookups, setLookups] = useState(null);
    const [loading, setLoading] = useState(true);

    // States for Modals
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingContact, setEditingContact] = useState(null);
    const [roles, setRoles] = useState([]);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [contactToDelete, setContactToDelete] = useState(null);

    // Export State
    const [showExportMenu, setShowExportMenu] = useState(false);

    // Filters
    const [filters, setFilters] = useState({
        search: '',
        fylke_id: '',
        type_skole_id: '',
        status_id: ''
    });

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            const [contactData, lookupData] = await Promise.all([
                storageService.getAllContacts(filters),
                storageService.getLookups()
            ]);
            setContacts(contactData);
            setLookups(lookupData);
            setRoles(lookupData?.rolle_kontaktperson || []); // Set Roles for modal
            setLoading(false);
        };
        init();
    }, [filters]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const handleExport = (type) => {
        const filename = `kontakter_export_${new Date().toISOString().split('T')[0]}`;

        if (type === 'csv') {
            const headers = [
                { key: 'navn', label: 'Navn' },
                { key: 'rolle_navn', label: 'Rolle' },
                { key: 'skole_navn', label: 'Skole' },
                { key: 'epost', label: 'E-post' },
                { key: 'telefon', label: 'Telefon' },
                { key: 'fylke_navn', label: 'Fylke' },
                { key: 'kommune_navn', label: 'Kommune' },
                { key: 'status_obj', label: 'Status' }
            ];
            const data = contacts.map(c => ({
                ...c,
                status_obj: c.status_obj?.navn || 'Ukjent'
            }));
            exportToCSV(data, filename, headers);
        } else if (type === 'pdf') {
            const columns = [
                { header: 'Navn', dataKey: 'navn' },
                { header: 'Rolle', dataKey: 'rolle_navn' },
                { header: 'Skole', dataKey: 'skole_navn' },
                { header: 'E-post', dataKey: 'epost' },
                { header: 'Telefon', dataKey: 'telefon' },
                { header: 'Kommune', dataKey: 'kommune_navn' },
                { header: 'Status', dataKey: 'status_navn' }
            ];
            const data = contacts.map(c => ({
                ...c,
                status_navn: c.status_obj?.navn || 'Ukjent'
            }));
            exportToPDF(data, filename, 'Oversikt Kontaktpersoner', columns);
        }
        setShowExportMenu(false);
    };

    const getStatusColor = (statusId) => {
        switch (statusId) {
            case 'DELTAKER': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
            case 'KONTAKTET': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'IKKE_INT': return 'bg-rose-100 text-rose-700 border-rose-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    // --- ACTIONS ---
    const handleEdit = (contact, e) => {
        e.stopPropagation();
        setEditingContact(contact);
        setIsEditModalOpen(true);
    };

    const handleSaveContact = async (contactData) => {
        // Save via service
        const savedContact = await storageService.saveContact(contactData);

        // Refresh list to get updated data including enriched fields if necessary (or just generic reload)
        // For simplicity, let's reload the list or manually update. 
        // Since we need school info which might not be in the form, reloading is safer for "getAllContacts" consistency.
        // But for speed, let's just update the fields we know.

        // Re-fetching is easiest to ensure "enriched" fields like school name persist correctly if we had just updated them (we didn't, but still).
        const updatedList = await storageService.getAllContacts(filters);
        setContacts(updatedList);

        setIsEditModalOpen(false);
        setEditingContact(null);
    };

    const confirmDelete = (contact, e) => {
        e.stopPropagation();
        setContactToDelete(contact);
        setDeleteModalOpen(true);
    };

    const handleDelete = async () => {
        if (!contactToDelete) return;

        await storageService.deleteContact(contactToDelete.kontaktperson_id);

        // Update list
        setContacts(contacts.filter(c => c.kontaktperson_id !== contactToDelete.kontaktperson_id));
        setDeleteModalOpen(false);
        setContactToDelete(null);
    };

    return (
        <div className="container mx-auto pb-12 max-w-7xl animate-fade-in relative">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-end mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 mb-2">Kontaktpersoner ({contacts.length})</h1>
                    <p className="text-slate-500">Oversikt over alle registrerte kontaktpersoner ved skolene.</p>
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
                        placeholder="Søk etter navn eller skole..."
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
                        <option value="">Alle Fylker (Skole)</option>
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
                        <option value="">Alle Skoletyper</option>
                        {lookups?.type_skole.map(t => <option key={t.id} value={t.id}>{t.navn}</option>)}
                    </select>
                    <School className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                </div>

                {/* Optional Status Filter */}
                <div className="relative">
                    <select
                        className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-50/50 transition-all appearance-none"
                        value={filters.status_id}
                        onChange={(e) => handleFilterChange('status_id', e.target.value)}
                    >
                        <option value="">Alle Statuser (Skole)</option>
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
                            <th className="px-8 py-6">Navn / Rolle</th>
                            <th className="px-8 py-6">Skole</th>
                            <th className="px-8 py-6">Kontaktinfo</th>
                            <th className="px-8 py-6">Fylke</th>
                            <th className="px-8 py-6">Kommune</th>
                            <th className="px-8 py-6">Status (Skole)</th>
                            <th className="px-8 py-6 w-10">Handling</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            [...Array(5)].map((_, i) => (
                                <tr key={i} className="animate-pulse">
                                    <td className="px-8 py-6"><div className="h-4 bg-slate-200 rounded w-1/2 mb-2"></div><div className="h-3 bg-slate-100 rounded w-1/3"></div></td>
                                    <td className="px-8 py-6"><div className="h-4 bg-slate-200 rounded w-3/4"></div></td>
                                    <td className="px-8 py-6"><div className="h-4 bg-slate-200 rounded w-1/2 mb-2"></div><div className="h-3 bg-slate-100 rounded w-2/3"></div></td>
                                    <td className="px-8 py-6"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
                                    <td className="px-8 py-6"><div className="h-4 bg-slate-200 rounded w-1/2"></div></td>
                                    <td className="px-8 py-6"><div className="h-6 bg-slate-200 rounded-full w-20"></div></td>
                                    <td className="px-8 py-6"></td>
                                </tr>
                            ))
                        ) : (
                            contacts.map(contact => (
                                <tr
                                    key={contact.kontaktperson_id}
                                    onClick={() => navigate(`/crm/skoler/${contact.skole_id}`)}
                                    className="border-b border-slate-100 hover:bg-slate-50 transition-colors cursor-pointer last:border-0 group"
                                >
                                    <td className="px-8 py-6">
                                        <div className="font-semibold text-slate-900 flex items-center gap-2">
                                            {contact.er_primar && <User size={14} className="text-blue-600" fill="currentColor" />}
                                            {contact.navn}
                                        </div>
                                        <div className="text-sm text-slate-500">{contact.rolle_navn}</div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="font-medium text-blue-600 hover:underline">
                                            {contact.skole_navn}
                                        </div>
                                        <div className="text-xs text-slate-400">{contact.type_skole_navn}</div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col gap-1 text-sm text-slate-600">
                                            <div className="flex items-center gap-1.5"><Phone size={14} className="text-slate-400" /> {contact.telefon}</div>
                                            <div className="flex items-center gap-1.5"><Mail size={14} className="text-slate-400" /> {contact.epost}</div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="text-sm text-slate-600">{contact.fylke_navn}</div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="text-sm text-slate-600">{contact.kommune_navn}</div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(contact.status_id)}`}>
                                            {contact.status_obj?.navn || 'Ukjent'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={(e) => handleEdit(contact, e)}
                                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Rediger"
                                            >
                                                <Edit size={18} />
                                            </button>
                                            <button
                                                onClick={(e) => confirmDelete(contact, e)}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Slett"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                        {!loading && contacts.length === 0 && (
                            <tr>
                                <td colSpan="6" className="px-12 py-12 text-center text-slate-500">
                                    Ingen kontaktpersoner funnet med valgte filtre.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Edit Contact Modal */}
            <ContactModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                contact={editingContact}
                schoolId={editingContact?.skole_id} // Pass the ID, but modal might need to be careful not to overwrite if we were creating (which we aren't here)
                onSave={handleSaveContact}
                roles={roles}
            />

            {/* Delete Confirmation Modal */}
            {deleteModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl m-4">
                        <div className="flex flex-col items-center text-center mb-6">
                            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
                                <AlertTriangle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-900 mb-2">Slett Kontaktperson?</h3>
                            <p className="text-slate-500">
                                Er du sikker på at du vil slette <strong>{contactToDelete?.navn}</strong>?
                                Dette kan ikke angres.
                            </p>
                        </div>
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
                                Slett kontaktperson
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ContactsPage;
