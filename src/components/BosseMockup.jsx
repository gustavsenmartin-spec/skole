import { useState } from 'react';
import { Calendar, Clock, MapPin, ArrowRight, Battery, Wifi } from 'lucide-react';

const BosseMockup = () => {
    return (
        <div className="flex justify-center items-start min-h-[800px] py-10 bg-slate-50">
            {/* Mobile Device Frame */}
            <div className="w-full max-w-[400px] bg-white rounded-[3rem] shadow-2xl overflow-hidden border-8 border-slate-900 relative">

                {/* Status Bar Mockup */}
                <div className="bg-navy-900 text-white px-6 py-3 flex justify-between items-center text-xs font-medium">
                    <span>9:41</span>
                    <div className="flex gap-1.5 items-center">
                        <Wifi size={14} />
                        <Battery size={14} />
                    </div>
                </div>

                {/* App Content */}
                <div className="h-full bg-slate-50 overflow-y-auto pb-20">

                    {/* Header */}
                    <header className="bg-navy-900 text-white p-6 pt-10 rounded-b-[2rem] shadow-lg mb-6">
                        <div className="flex justify-between items-start mb-6">
                            <div className="text-2xl font-black tracking-tight flex items-center gap-2">
                                <span className="text-orange-500">🟧</span>
                                TV-aksjonen
                            </div>
                            <button className="text-white/80 text-sm font-medium">Meny</button>
                        </div>
                        <h1 className="text-2xl font-bold leading-tight mb-2">
                            Bli Bøssebærer
                        </h1>
                        <p className="text-blue-200 text-sm">
                            Vær med på årets viktigste søndagstur!
                        </p>
                    </header>

                    {/* Registration Form */}
                    <div className="px-5 space-y-6">

                        {/* Info Card */}
                        <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                                    <Calendar size={24} />
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase text-slate-400">Dato</div>
                                    <div className="font-bold text-navy-900">Søndag 19. oktober</div>
                                </div>
                            </div>
                            <div className="h-px bg-slate-100 my-2"></div>
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600">
                                    <Clock size={24} />
                                </div>
                                <div>
                                    <div className="text-xs font-bold uppercase text-slate-400">Tidspunkt</div>
                                    <div className="font-bold text-navy-900">16:00 - 18:00</div>
                                </div>
                            </div>
                        </div>

                        {/* Form Fields */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Fullt navn</label>
                                <input
                                    type="text"
                                    placeholder="Ola Nordmann"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-100 transition-all font-medium"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Mobilnummer</label>
                                <input
                                    type="tel"
                                    placeholder="912 34 567"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-100 transition-all font-medium"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1.5">Postnummer</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        placeholder="0000"
                                        className="w-24 px-4 py-3 rounded-xl border border-slate-200 bg-white focus:border-navy-500 focus:ring-4 focus:ring-navy-100 transition-all font-medium text-center"
                                    />
                                    <button className="flex-1 bg-slate-100 text-slate-600 font-semibold rounded-xl hover:bg-slate-200 transition-colors text-sm flex items-center justify-center gap-2">
                                        <MapPin size={16} /> Bruk min posisjon
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Submit Button */}
                        <button className="w-full bg-navy-900 text-white font-bold py-4 rounded-xl shadow-lg shadow-navy-900/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                            <span>Registrer meg</span>
                            <ArrowRight size={20} />
                        </button>

                        <p className="text-xs text-center text-slate-400 px-4 leading-relaxed">
                            Ved å registrere deg samtykker du til at vi kan kontakte deg med informasjon om TV-aksjonen.
                        </p>
                    </div>
                </div>

                {/* Home Indicator */}
                <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2 w-32 h-1 bg-slate-900/20 rounded-full"></div>
            </div>
        </div>
    );
};

export default BosseMockup;
