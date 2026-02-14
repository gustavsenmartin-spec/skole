import { useState, useEffect } from 'react';
import { Settings, Save, User, Plus, Trash2, X } from 'lucide-react';
import { storageService } from '../services/storageService';

const SettingsPage = () => {
    const [responsiblePersons, setResponsiblePersons] = useState([]);
    const [newPerson, setNewPerson] = useState({ navn: '', epost: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        const lookups = await storageService.getLookups();
        setResponsiblePersons(lookups.ansvarlig_tva || []);
        setLoading(false);
    };

    const handleAddPerson = async (e) => {
        e.preventDefault();
        if (!newPerson.navn) return;

        try {
            await storageService.saveResponsiblePerson(newPerson);
            setNewPerson({ navn: '', epost: '' });
            loadData(); // Reload to get new ID and updated list
        } catch (error) {
            console.error("Failed to save person:", error);
            alert("Kunne ikke lagre ansvarlig person. Sjekk at databasen er oppdatert.");
        }
    };

    const handleDeletePerson = async (id) => {
        if (!window.confirm("Er du sikker på at du vil slette denne personen?")) return;
        try {
            await storageService.deleteResponsiblePerson(id);
            loadData();
        } catch (error) {
            console.error("Failed to delete person", error);
        }
    };

    return (
        <div className="container mx-auto max-w-7xl animate-fade-in pb-12">
            <h1 className="text-3xl font-bold text-navy-900 mb-2">Innstillinger</h1>
            <p className="text-slate-500 mb-8">Administrer CRM-applikasjonen</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* General Settings */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-fit">
                    <div className="p-6 border-b border-slate-100">
                        <h3 className="font-bold text-lg text-navy-900 flex items-center gap-2">
                            <Settings size={20} /> Generelt
                        </h3>
                    </div>
                    <div className="p-8 space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Navn på kampanje</label>
                            <input type="text" className="form-input w-full" defaultValue="TV-aksjonen 2026" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Standard visning</label>
                            <select className="form-select w-full">
                                <option>Skoler (Liste)</option>
                                <option>Dashbord</option>
                            </select>
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                            <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-navy-900" defaultChecked />
                            <label className="text-sm font-medium text-slate-700">Aktiver mørk modus (beta)</label>
                        </div>
                    </div>
                    <div className="bg-slate-50 p-6 flex justify-end">
                        <button className="bg-navy-900 text-white px-6 py-2 rounded-lg font-bold hover:bg-navy-800 transition-colors flex items-center gap-2">
                            <Save size={18} /> Lagre endringer
                        </button>
                    </div>
                </div>

                {/* Responsible Persons Settings */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden h-fit">
                    <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                        <h3 className="font-bold text-lg text-navy-900 flex items-center gap-2">
                            <User size={20} /> Ansvarlige Personer
                        </h3>
                        <span className="text-xs font-medium px-2 py-1 bg-blue-50 text-blue-700 rounded-lg">
                            {responsiblePersons.length} personer
                        </span>
                    </div>

                    <div className="p-6">
                        {/* List */}
                        <div className="space-y-3 mb-8">
                            {loading ? (
                                <div className="text-center py-4 text-slate-400">Laster...</div>
                            ) : responsiblePersons.length === 0 ? (
                                <div className="text-center py-4 text-slate-400 italic">Ingen ansvarlige lagt til enda.</div>
                            ) : (
                                responsiblePersons.map(person => (
                                    <div key={person.id} className="flex justify-between items-center p-3 rounded-xl bg-slate-50 border border-slate-100 group">
                                        <div>
                                            <div className="font-bold text-slate-700">{person.navn}</div>
                                            <div className="text-xs text-slate-500">{person.epost || 'Ingen e-post'}</div>
                                        </div>
                                        <button
                                            onClick={() => handleDeletePerson(person.id)}
                                            className="text-slate-400 hover:text-red-600 p-2 rounded-full hover:bg-red-50 transition-colors"
                                            title="Slett person"
                                            disabled={['1', '2'].includes(person.id)} // Protect seed data if IDs match strings '1', '2' (legacy check)
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Add Form */}
                        <div className="pt-6 border-t border-slate-100">
                            <h4 className="font-bold text-sm text-slate-900 mb-4 uppercase tracking-wide">Legg til ny person</h4>
                            <form onSubmit={handleAddPerson} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">Navn</label>
                                    <input
                                        type="text"
                                        required
                                        className="form-input w-full text-sm"
                                        placeholder="F.eks. Kari Nordmann"
                                        value={newPerson.navn}
                                        onChange={e => setNewPerson({ ...newPerson, navn: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-1">E-post (valgfritt)</label>
                                    <input
                                        type="email"
                                        className="form-input w-full text-sm"
                                        placeholder="kari@tvaksjonen.no"
                                        value={newPerson.epost}
                                        onChange={e => setNewPerson({ ...newPerson, epost: e.target.value })}
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
                                >
                                    <Plus size={18} /> Legg til person
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
