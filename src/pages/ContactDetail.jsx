import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { ArrowLeft, User, Phone, Mail, Save, Clock, MessageSquare, Building2 } from 'lucide-react';

const ContactDetail = () => {
    const { id, contactId } = useParams(); // id = schoolId
    const navigate = useNavigate();
    const [contact, setContact] = useState(null);
    const [logs, setLogs] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        navn: '',
        rolle_k_id: '',
        epost: '',
        telefon: '',
        er_primar: false
    });

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [contacts, schoolLogs, lookups] = await Promise.all([
                storageService.getContacts(id),
                storageService.getLogs(id),
                storageService.getLookups()
            ]);

            const currentContact = contacts.find(c => c.kontaktperson_id === contactId);
            if (currentContact) {
                setContact(currentContact);
                setFormData(currentContact);
            }

            // Filter logs for this contact
            const contactLogs = schoolLogs.filter(l => l.kontaktperson_id === contactId);
            setLogs(contactLogs);
            setRoles(lookups?.rolle_kontaktperson || []);
            setLoading(false);
        };
        fetchData();
    }, [id, contactId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const updatedContact = { ...formData, skole_id: id, kontaktperson_id: contactId };
        await storageService.saveContact(updatedContact);
        setContact(updatedContact);
        setSaving(false);
        // Optional: show toast or feedback
    };

    if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-900"></div></div>;
    if (!contact) return <div className="p-12 text-center">Kontaktperson ikke funnet</div>;

    return (
        <div className="container mx-auto pb-12 max-w-5xl animate-fade-in">
            <button onClick={() => navigate(`/crm/skoler/${id}`)} className="flex items-center gap-2 text-slate-500 hover:text-navy-900 mb-6 transition-colors">
                <ArrowLeft size={18} /> Tilbake til skole
            </button>

            <div className="flex items-center gap-4 mb-8">
                <div className="w-16 h-16 rounded-full bg-navy-100 flex items-center justify-center text-navy-700 font-bold text-2xl">
                    {contact.navn.charAt(0)}
                </div>
                <div>
                    <h1 className="text-3xl font-bold text-navy-900">{contact.navn}</h1>
                    <p className="text-slate-500">{contact.rolle_navn || roles.find(r => r.id === contact.rolle_k_id)?.navn}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Edit Form */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
                        <div className="flex items-center gap-2 mb-6 text-navy-900 font-bold border-b border-slate-100 pb-4">
                            <User size={20} />
                            <h2>Rediger Informasjon</h2>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Navn</label>
                                <input required className="form-input w-full" value={formData.navn} onChange={e => setFormData({ ...formData, navn: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Rolle</label>
                                <select className="form-select w-full" value={formData.rolle_k_id} onChange={e => setFormData({ ...formData, rolle_k_id: e.target.value })}>
                                    {roles.map(r => <option key={r.id} value={r.id}>{r.navn}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Telefon</label>
                                <input className="form-input w-full" value={formData.telefon} onChange={e => setFormData({ ...formData, telefon: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">E-post</label>
                                <input className="form-input w-full" value={formData.epost} onChange={e => setFormData({ ...formData, epost: e.target.value })} />
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="primar"
                                    className="w-4 h-4 rounded border-slate-300 text-navy-900 focus:ring-navy-500"
                                    checked={formData.er_primar}
                                    onChange={e => setFormData({ ...formData, er_primar: e.target.checked })}
                                />
                                <label htmlFor="primar" className="text-sm font-medium text-slate-700">Sett som primærkontakt</label>
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 transition-colors mt-4 flex items-center justify-center gap-2"
                            >
                                <Save size={18} />
                                {saving ? 'Lagrer...' : 'Lagre Endringer'}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Log History */}
                <div className="lg:col-span-2">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 h-full">
                        <div className="flex items-center gap-2 mb-6 text-navy-900 font-bold border-b border-slate-100 pb-4">
                            <Clock size={20} />
                            <h2>Historikk & Oppfølging</h2>
                        </div>

                        {logs.length > 0 ? (
                            <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 pl-8 pb-4">
                                {logs.map(log => (
                                    <div key={log.kontakt_id} className="relative">
                                        <div className="absolute -left-[41px] bg-white border-2 border-slate-200 w-6 h-6 rounded-full flex items-center justify-center">
                                            <div className="w-2 h-2 bg-slate-300 rounded-full"></div>
                                        </div>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="font-bold text-navy-900 flex items-center gap-2">
                                                    {log.kanal === 'Telefon' && <Phone size={14} />}
                                                    {log.kanal === 'E-post' && <Mail size={14} />}
                                                    {log.kanal}
                                                </div>
                                                <div className="text-xs text-slate-400">{new Date(log.dato).toLocaleString()}</div>
                                            </div>
                                            <p className="text-slate-600">{log.oppsummering}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-slate-400">
                                <MessageSquare size={48} className="mx-auto mb-4 opacity-20" />
                                <p>Ingen loggføringer registrert på denne kontakten.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactDetail;
