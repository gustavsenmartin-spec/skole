import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { geoService } from '../services/geoService';
import { ArrowLeft, Save, Building2, MapPin, Phone, Mail } from 'lucide-react';

const SchoolEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = !id;

    const [loading, setLoading] = useState(!isNew);
    const [saving, setSaving] = useState(false);
    const [lookups, setLookups] = useState(null);
    const [counties, setCounties] = useState([]);
    const [municipalities, setMunicipalities] = useState([]);
    const [filteredMunicipalities, setFilteredMunicipalities] = useState([]);

    const [formData, setFormData] = useState({
        navn: '',
        bedriftsnummer: '',
        epost: '',
        telefon: '',
        adresse: '',
        type_skole_id: 'GS',
        fylke_id: '',
        kommune_id: '',
        status_id: 'NY',
        ansvarlig_tva_id: ''
    });

    useEffect(() => {
        const init = async () => {
            const [lookupData, countyData, municipalityData] = await Promise.all([
                storageService.getLookups(),
                geoService.getCounties(),
                geoService.getMunicipalities()
            ]);

            setLookups(lookupData);
            setCounties(countyData);
            setMunicipalities(municipalityData);

            if (!isNew) {
                const school = await storageService.getSchoolById(id);
                if (school) {
                    setFormData(school);
                }
            }
            setLoading(false);
        };
        init();
    }, [id, isNew]);

    // Filter municipalities when fylke changes
    useEffect(() => {
        if (formData.fylke_id) {
            // Use startsWith since fylkesnummer is first 2 digits of kommunenummer
            const filtered = municipalities.filter(m => m.kommunenummer.startsWith(String(formData.fylke_id)));
            setFilteredMunicipalities(filtered);
        } else {
            setFilteredMunicipalities([]);
        }
    }, [formData.fylke_id, municipalities]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const savedSchool = await storageService.saveSchool(formData);
            navigate(`/crm/skoler/${savedSchool.skole_id}`);
        } catch (error) {
            console.error(error);
            alert('Feil ved lagring');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex justify-center p-20 animate-spin"><div className="w-8 h-8 rounded-full border-2 border-navy-900 border-t-transparent"></div></div>;

    return (
        <div className="max-w-4xl mx-auto pb-12 animate-fade-in">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-navy-900 mb-6 transition-colors">
                <ArrowLeft size={18} /> Avbryt
            </button>

            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900">{isNew ? 'Ny Skole' : 'Rediger Skole'}</h1>
                    <p className="text-slate-500">Fyll ut informasjonen om skolen.</p>
                </div>
                <button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-medium shadow-sm hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                    <Save size={18} />
                    {saving ? 'Lagrer...' : 'Lagre Skole'}
                </button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* General Info */}
                <div className="space-y-6">
                    <h3 className="font-semibold text-lg text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2"><Building2 size={18} /> Generelt</h3>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Skolenavn <span className="text-red-500">*</span></label>
                        <input required name="navn" value={formData.navn} onChange={handleChange} className="form-input w-full" placeholder="F.eks. Nordpolen Skole" />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Organisasjonsnummer</label>
                        <input name="bedriftsnummer" value={formData.bedriftsnummer} onChange={handleChange} className="form-input w-full" placeholder="9 sifre" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Skole Type</label>
                            <select name="type_skole_id" value={formData.type_skole_id} onChange={handleChange} className="form-select w-full">
                                {lookups?.type_skole.map(t => <option key={t.id} value={t.id}>{t.navn}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Status</label>
                            <select name="status_id" value={formData.status_id} onChange={handleChange} className="form-select w-full">
                                {lookups?.status.map(s => <option key={s.id} value={s.id}>{s.navn}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Location & Contact */}
                <div className="space-y-6">
                    <h3 className="font-semibold text-lg text-slate-900 border-b border-slate-100 pb-2 flex items-center gap-2"><MapPin size={18} /> Lokasjon & Kontakt</h3>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Adresse</label>
                        <input name="adresse" value={formData.adresse} onChange={handleChange} className="form-input w-full" />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Fylke</label>
                            <select name="fylke_id" value={formData.fylke_id} onChange={handleChange} className="form-select w-full">
                                <option value="">Velg Fylke</option>
                                {counties.map(f => <option key={f.fylkesnummer} value={f.fylkesnummer}>{f.fylkesnavn}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Kommune</label>
                            <select
                                name="kommune_id"
                                value={formData.kommune_id}
                                onChange={handleChange}
                                className="form-select w-full"
                                disabled={!formData.fylke_id}
                            >
                                <option value="">Velg Kommune</option>
                                {filteredMunicipalities.map(m => <option key={m.kommunenummer} value={m.kommunenummer}>{m.kommunenavn}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Ansvarlig TVA</label>
                            <select name="ansvarlig_tva_id" value={formData.ansvarlig_tva_id} onChange={handleChange} className="form-select w-full">
                                <option value="">Velg Ansvarlig</option>
                                {lookups?.ansvarlig_tva.map(a => <option key={a.id} value={a.id}>{a.navn}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-4 pt-2">
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input name="telefon" value={formData.telefon} onChange={handleChange} className="form-input w-full pl-10" placeholder="Telefonnummer" />
                        </div>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <input name="epost" value={formData.epost} onChange={handleChange} className="form-input w-full pl-10" placeholder="E-post adresse" />
                        </div>
                    </div>
                </div>

            </form>
        </div>
    );
};

export default SchoolEdit;
