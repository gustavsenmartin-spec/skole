import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const ContactModal = ({ isOpen, onClose, contact, schoolId, onSave, roles }) => {
    const [formData, setFormData] = useState({
        navn: '',
        rolle_k_id: 'LAERER',
        epost: '',
        telefon: '',
        er_primar: false
    });

    useEffect(() => {
        if (contact) {
            setFormData(contact); // Edit mode
        } else {
            setFormData({ // Reset for new
                navn: '',
                rolle_k_id: 'LAERER',
                epost: '',
                telefon: '',
                er_primar: false,
                skole_id: schoolId
            });
        }
    }, [contact, schoolId, isOpen]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...formData, skole_id: schoolId });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl m-4">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-navy-900">{contact ? 'Rediger Kontakt' : 'Ny Kontaktperson'}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-navy-900"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Navn</label>
                        <input required className="form-input w-full" value={formData.navn} onChange={e => setFormData({ ...formData, navn: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-1">Rolle</label>
                        <select className="form-select w-full" value={formData.rolle_k_id} onChange={e => setFormData({ ...formData, rolle_k_id: e.target.value })}>
                            {roles?.map(r => <option key={r.id} value={r.id}>{r.navn}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Telefon</label>
                            <input className="form-input w-full" value={formData.telefon} onChange={e => setFormData({ ...formData, telefon: e.target.value })} />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">E-post</label>
                            <input className="form-input w-full" value={formData.epost} onChange={e => setFormData({ ...formData, epost: e.target.value })} />
                        </div>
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
                    <button type="submit" className="w-full bg-navy-900 text-white py-3 rounded-xl font-bold hover:bg-navy-800 transition-colors mt-4">
                        Lagre Kontaktperson
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ContactModal;
