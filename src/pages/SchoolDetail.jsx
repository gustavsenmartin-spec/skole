import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storageService } from '../services/storageService'; // Use Storage Service
import { geoService } from '../services/geoService';
import {
    Phone, Mail, MapPin, Calendar, Clock, ArrowLeft,
    User, MessageSquare, TrendingUp, Plus, CheckCircle2, Edit, X, Building2, School, Trash2
} from 'lucide-react';
import { KpiCard } from '../components/Shared';
import ContactModal from '../components/ContactModal';



// Participation Modal Component
const ParticipationModal = ({ isOpen, onClose, schoolId, onSave, activities, participation }) => {
    const [formData, setFormData] = useState({
        arstall: new Date().getFullYear(),
        aktivitet_id: 'SKOLELOP',
        resultat_innsamlet: 0,
        resultat_annet: ''
    });

    useEffect(() => {
        if (participation) {
            setFormData(participation);
        } else {
            setFormData({
                arstall: new Date().getFullYear(),
                aktivitet_id: 'SKOLELOP',
                resultat_innsamlet: 0,
                resultat_annet: ''
            });
        }
    }, [participation, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, skole_id: schoolId });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl m-4">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-navy-900">Registrer Deltakelse</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-navy-900"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Årstall</label>
                            <input required type="number" className="form-input w-full" value={formData.arstall} onChange={e => setFormData({ ...formData, arstall: parseInt(e.target.value) })} />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Aktivitet</label>
                            <select className="form-select w-full" value={formData.aktivitet_id} onChange={e => setFormData({ ...formData, aktivitet_id: e.target.value })}>
                                {activities?.map(a => <option key={a.id} value={a.id}>{a.navn}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Innsamlet Beløp (kr)</label>
                        <input type="number" className="form-input w-full" value={formData.resultat_innsamlet} onChange={e => setFormData({ ...formData, resultat_innsamlet: parseInt(e.target.value) || 0 })} />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Notat / Resultat</label>
                        <textarea className="form-input w-full min-h-[80px]" placeholder="Eks. Stor entusiasme, regnvær..." value={formData.resultat_annet} onChange={e => setFormData({ ...formData, resultat_annet: e.target.value })} />
                    </div>
                    <button type="submit" className="w-full bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 transition-colors mt-4">
                        Lagre Deltakelse
                    </button>
                </form>
            </div>
        </div>
    );
};


const SchoolDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [school, setSchool] = useState(null);
    const [contacts, setContacts] = useState([]);
    const [logs, setLogs] = useState([]);
    const [participation, setParticipation] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    // New Log State
    const [newLog, setNewLog] = useState('');
    const [logChannel, setLogChannel] = useState('Telefon');
    const [logContactId, setLogContactId] = useState('');

    // Contact Modal State
    const [isContactModalOpen, setIsContactModalOpen] = useState(false);
    const [editingContact, setEditingContact] = useState(null);
    const [editingParticipation, setEditingParticipation] = useState(null);
    const [roles, setRoles] = useState([]);

    // Participation Modal State
    const [isParticipationModalOpen, setIsParticipationModalOpen] = useState(false);
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const [s, c, l, p, lookups] = await Promise.all([
                storageService.getSchoolById(id),
                storageService.getContacts(id),
                storageService.getLogs(id),
                storageService.getParticipation(id),
                storageService.getLookups()
            ]);

            // Enrich school with municipality name if present
            if (s && s.kommune_id) {
                const kName = await geoService.getMunicipalityName(s.kommune_id);
                s.kommune_navn = kName;
            }

            setSchool(s);
            setContacts(c);
            setLogs(l);
            setParticipation(p);
            setParticipation(p);
            setRoles(lookups?.rolle_kontaktperson || []);
            setActivities(lookups?.aktivitet || []);
            setLoading(false);
        };
        fetchData();
    }, [id]);

    const handleAddLog = async (e) => {
        e.preventDefault();
        if (!newLog.trim()) return;

        const entry = await storageService.saveLog({
            skole_id: id,
            oppsummering: newLog,
            kanal: logChannel,
            kontaktperson_id: logContactId,
            ansvarlig_tva_id: '1' // Hardcoded for demo
        });

        // Optimistically update list with contact name if selected
        const contactName = contacts.find(c => c.kontaktperson_id === logContactId)?.navn;
        const optimisticEntry = { ...entry, kontakt_navn: contactName };

        setLogs([optimisticEntry, ...logs]);
        setNewLog('');
        setLogContactId('');
    };

    const handleSaveContact = async (contactData) => {
        const savedContact = await storageService.saveContact(contactData);
        if (contactData.kontaktperson_id) {
            setContacts(contacts.map(c => c.kontaktperson_id === savedContact.kontaktperson_id ? savedContact : c));
        } else {
            setContacts([...contacts, savedContact]);
        }
        setIsContactModalOpen(false);
        setEditingContact(null);
    };

    const handleSaveParticipation = async (partData) => {
        const savedPart = await storageService.saveParticipation(partData);
        // Hydrate locally for immediate update (simplification)
        const hydrated = {
            ...savedPart,
            aktivitet_navn: activities.find(a => a.id === savedPart.aktivitet_id)?.navn
        };

        if (partData.deltakelse_id) {
            setParticipation(participation.map(p => p.deltakelse_id === savedPart.deltakelse_id ? hydrated : p).sort((a, b) => b.arstall - a.arstall));
        } else {
            setParticipation([hydrated, ...participation].sort((a, b) => b.arstall - a.arstall));
        }
        setIsParticipationModalOpen(false);
        setEditingParticipation(null);
    };

    const handleDeleteParticipation = async (participationId) => {
        if (window.confirm('Er du sikker på at du vil slette denne deltakelsen?')) {
            await storageService.deleteParticipation(participationId);
            setParticipation(participation.filter(p => p.deltakelse_id !== participationId));
        }
    };

    if (loading) return <div className="flex justify-center p-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy-900"></div></div>;
    if (!school) return <div className="p-12 text-center">Skole ikke funnet</div>;

    return (
        <div className="container mx-auto pb-12 max-w-7xl animate-fade-in">
            {/* Back Button */}
            <button onClick={() => navigate('/crm/skoler')} className="flex items-center gap-2 text-slate-500 hover:text-navy-900 mb-6 transition-colors">
                <ArrowLeft size={18} /> Tilbake til oversikt
            </button>

            {/* Header */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-8 relative overflow-hidden">
                <div className="absolute top-8 right-8 z-20">
                    <button
                        onClick={() => navigate(`/crm/skoler/${id}/rediger`)}
                        className="bg-white text-slate-700 px-4 py-2 rounded-xl font-medium shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-2 text-sm"
                    >
                        <Edit size={16} /> Rediger
                    </button>
                </div>
                <div className="relative z-10 flex flex-col md:flex-row justify-between gap-8">
                    <div>
                        <h1 className="text-3xl font-semibold text-slate-900 mb-2">
                            {school.navn} <span className="text-slate-400 font-normal text-2xl">({school.status_obj?.navn})</span>
                        </h1>

                        {/* School Type & Org Nr */}
                        <div className="flex flex-col gap-1 mb-4">
                            <div className="flex items-center gap-2 text-slate-600">
                                <School size={18} />
                                <span>{school.type_skole_navn}</span>
                            </div>
                            <div className="flex items-center gap-2 text-slate-600">
                                <Building2 size={18} />
                                <span>{school.bedriftsnummer}</span>
                            </div>
                        </div>
                        <div className="flex flex-col gap-2 text-slate-600">
                            <div className="flex items-center gap-2"><MapPin size={16} /> {school.adresse}, {school.kommune_navn || school.fylke_navn}</div>
                            <div className="flex items-center gap-2"><Phone size={16} /> {school.telefon}</div>
                            <div className="flex items-center gap-2"><Mail size={16} /> {school.epost}</div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-1 min-w-[250px] justify-center text-right mb-6">
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Totalt Innsamlet:</span>
                            <span className="text-xl font-semibold text-slate-900">
                                {participation.reduce((acc, curr) => acc + (parseInt(curr.resultat_innsamlet) || 0), 0).toLocaleString()} kr
                            </span>
                        </div>
                        <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Ansvarlig:</span>
                            <span className="text-lg font-bold text-navy-900">{school.ansvarlig_navn || 'Ingen'}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs Navigation - Segmented Control */}
            <div className="bg-slate-100 p-1.5 rounded-2xl inline-flex gap-1 mb-8 overflow-x-auto">
                {[
                    { id: 'overview', label: 'Oversikt', icon: <Building2 size={16} /> },
                    { id: 'contacts', label: 'Kontaktpersoner', icon: <User size={16} /> },
                    { id: 'log', label: 'Logg & Oppfølging', icon: <MessageSquare size={16} /> },
                    { id: 'participation', label: 'Deltakelse', icon: <TrendingUp size={16} /> }
                ].map(tab => {
                    const isActive = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={[
                                "flex items-center gap-2",
                                "px-4 py-2",
                                "text-sm font-medium",
                                "rounded-xl",
                                "transition-all",
                                "whitespace-nowrap",
                                isActive
                                    ? "bg-white text-slate-900 shadow-sm"
                                    : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                            ].join(" ")}
                        >
                            {tab.icon}
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
                {/* CONTACTS TAB */}
                {activeTab === 'contacts' && (
                    <div className="animate-fade-in">
                        <button
                            onClick={() => { setEditingContact(null); setIsContactModalOpen(true); }}
                            className="mb-6 flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl font-medium shadow-sm hover:bg-blue-700 transition-colors"
                        >
                            <Plus size={18} /> Ny Kontaktperson
                        </button>
                        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold text-slate-500">Navn</th>
                                        <th className="px-6 py-4 font-semibold text-slate-500">Rolle</th>
                                        <th className="px-6 py-4 font-semibold text-slate-500">Telefon</th>
                                        <th className="px-6 py-4 font-semibold text-slate-500">E-post</th>
                                        <th className="px-6 py-4 font-semibold text-slate-500 w-24"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {contacts.map(c => (
                                        <tr key={c.kontaktperson_id} className="group hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div
                                                    className="font-bold text-navy-900 cursor-pointer hover:text-blue-600 transition-colors"
                                                    onClick={() => navigate(`/crm/skoler/${id}/kontakt/${c.kontaktperson_id}`)}
                                                >
                                                    {c.navn} {c.er_primar && <span className="text-slate-400 font-normal">(P)</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">{c.rolle_navn}</td>
                                            <td className="px-6 py-4 text-slate-600">
                                                <div className="flex items-center gap-2">
                                                    <Phone size={14} className="text-slate-400" />
                                                    {c.telefon}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">
                                                <div className="flex items-center gap-2">
                                                    <Mail size={14} className="text-slate-400" />
                                                    <a href={`mailto:${c.epost}`} className="hover:text-blue-600">{c.epost}</a>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => { setEditingContact(c); setIsContactModalOpen(true); }}
                                                    className="p-2 text-slate-400 hover:text-navy-900 rounded-lg hover:bg-white transition-all opacity-0 group-hover:opacity-100"
                                                >
                                                    <Edit size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {contacts.length === 0 && (
                                <div className="text-center py-12 text-slate-500">
                                    Ingen kontaktpersoner registrert ennå.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'log' && (
                    <div className="flex flex-row animate-fade-in items-start">
                        {/* Timeline */}
                        <div className="flex-1 space-y-8">
                            <h3 className="font-bold text-xl text-navy-900 mb-4">Historikk</h3>
                            <div className="relative border-l-2 border-slate-200 ml-3 space-y-8 pl-8 pb-4">
                                {logs.map(log => (
                                    <div key={log.kontakt_id} className="relative">
                                        <div className="absolute -left-[41px] bg-white border-2 border-slate-200 w-6 h-6 rounded-full flex items-center justify-center">
                                            <div className="w-2 h-2 bg-slate-300 rounded-full"></div>
                                        </div>
                                        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="font-bold text-navy-900 flex items-center gap-2">
                                                    {log.kanal === 'Telefon' && <Phone size={14} />}
                                                    {log.kanal === 'E-post' && <Mail size={14} />}
                                                    {log.kanal}
                                                </div>
                                                <div className="text-xs text-slate-400">{new Date(log.dato).toLocaleString()}</div>
                                            </div>
                                            {log.kontakt_navn && (
                                                <div className="text-sm font-medium text-slate-500 mb-2 flex items-center gap-1.5">
                                                    <User size={14} />
                                                    {log.kontakt_navn}
                                                </div>
                                            )}
                                            <p className="text-slate-600">{log.oppsummering}</p>
                                            <div className="mt-3 text-xs font-medium text-slate-400">Registrert av: Martin TVA</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Spacer Box */}
                        <div style={{ width: '100px', minWidth: '100px' }} className="shrink-0 hidden md:block"></div>

                        {/* Add Log Form */}
                        <div className="bg-slate-50 p-6 rounded-2xl h-fit border border-slate-100 w-[350px] shrink-0 sticky top-4">
                            <h3 className="font-bold text-navy-900 mb-4">Ny hendelse</h3>
                            <form onSubmit={handleAddLog} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kanal</label>
                                    <select
                                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-white"
                                        value={logChannel}
                                        onChange={e => setLogChannel(e.target.value)}
                                    >
                                        <option>Telefon</option>
                                        <option>E-post</option>
                                        <option>Møte</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Kontaktperson</label>
                                    <select
                                        className="w-full p-2.5 rounded-lg border border-slate-200 bg-white"
                                        value={logContactId}
                                        onChange={e => setLogContactId(e.target.value)}
                                    >
                                        <option value="">Ingen valgt</option>
                                        {contacts.map(c => (
                                            <option key={c.kontaktperson_id} value={c.kontaktperson_id}>{c.navn}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Oppsummering</label>
                                    <textarea
                                        className="w-full p-3 rounded-lg border border-slate-200 bg-white min-h-[100px]"
                                        placeholder="Hva ble snakket om?"
                                        value={newLog}
                                        onChange={e => setNewLog(e.target.value)}
                                    ></textarea>
                                </div>
                                <button type="submit" className="w-full bg-navy-900 text-white py-2.5 rounded-lg font-bold hover:bg-navy-800 transition-colors">
                                    Legg til
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* OVERVIEW / PARTICIPATION */}
                {(activeTab === 'overview' || activeTab === 'participation') && (
                    <div className="space-y-6 animate-fade-in">
                        {activeTab === 'participation' && (
                            <button
                                onClick={() => setIsParticipationModalOpen(true)}
                                className="mb-2 flex items-center gap-2 bg-navy-900 text-white px-4 py-2 rounded-lg font-bold shadow-sm hover:bg-navy-800 transition-colors"
                            >
                                <Plus size={18} /> Registrer Deltakelse
                            </button>
                        )}
                        {participation.length > 0 ? (
                            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                                <table className="w-full text-left">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            <th className="px-6 py-4 font-semibold text-slate-500">År</th>
                                            <th className="px-6 py-4 font-semibold text-slate-500">Aktivitet</th>
                                            <th className="px-6 py-4 font-semibold text-slate-500 text-right">Resultat</th>
                                            <th className="px-6 py-4 font-semibold text-slate-500">Notat</th>
                                            <th className="px-6 py-4 font-semibold text-slate-500 text-right w-24"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {participation.map(p => (
                                            <tr key={p.deltakelse_id}>
                                                <td className="px-6 py-4 font-bold text-navy-900 text-sm whitespace-nowrap">{p.arstall}</td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-sm font-medium bg-blue-50 text-blue-700 whitespace-nowrap">
                                                        {p.aktivitet_navn}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right font-medium text-sm whitespace-nowrap">{p.resultat_innsamlet.toLocaleString()} kr</td>
                                                <td className="px-6 py-4 text-sm text-slate-500">
                                                    <div style={{ maxWidth: '30ch' }} className="break-words whitespace-normal">
                                                        {p.resultat_annet}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-slate-500 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => {
                                                                setEditingParticipation(p);
                                                                setIsParticipationModalOpen(true);
                                                            }}
                                                            className="text-slate-400 hover:text-navy-900 p-1 rounded-full hover:bg-slate-100 transition-colors"
                                                            title="Rediger deltakelse"
                                                        >
                                                            <Edit size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteParticipation(p.deltakelse_id)}
                                                            className="text-slate-400 hover:text-red-600 p-1 rounded-full hover:bg-red-50 transition-colors"
                                                            title="Slett deltakelse"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-center py-12 bg-slate-50 rounded-2xl text-slate-500">
                                Ingen tidligere deltakelse registrert.
                            </div>
                        )}
                    </div>
                )}
            </div>

            <ContactModal
                isOpen={isContactModalOpen}
                onClose={() => setIsContactModalOpen(false)}
                contact={editingContact}
                schoolId={id}
                onSave={handleSaveContact}
                roles={roles}
            />

            <ParticipationModal
                isOpen={isParticipationModalOpen}
                onClose={() => {
                    setIsParticipationModalOpen(false);
                    setEditingParticipation(null);
                }}
                schoolId={id}
                onSave={handleSaveParticipation}
                activities={activities}
                participation={editingParticipation}
            />
        </div>
    );
};
export default SchoolDetail;
