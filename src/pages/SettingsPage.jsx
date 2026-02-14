import { Settings, Save } from 'lucide-react';

const SettingsPage = () => {
    return (
        <div className="container mx-auto max-w-7xl animate-fade-in">
            <h1 className="text-3xl font-bold text-navy-900 mb-2">Innstillinger</h1>
            <p className="text-slate-500 mb-8">Administrer CRM-applikasjonen</p>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden max-w-2xl">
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
        </div>
    );
};

export default SettingsPage;
