import { supabase } from '../lib/supabase';
import { geoService } from './geoService';

/**
 * Storage Service for School CRM
 * Persists data to localStorage to create a functional "local" app.
 */

const STORAGE_KEYS = {
    SCHOOLS: 'crm_schools',
    CONTACTS: 'crm_contacts',
    LOGS: 'crm_logs',
    PARTICIPATION: 'crm_participation',
    LOOKUPS: 'crm_lookups'
};

const SEED_DATA = {
    lookups: {
        fylker: [
            { id: '03', navn: 'Oslo' },
            { id: '11', navn: 'Rogaland' },
            { id: '15', navn: 'Møre og Romsdal' },
            { id: '18', navn: 'Nordland' },
            { id: '31', navn: 'Østfold' },
            { id: '32', navn: 'Akershus' },
            { id: '33', navn: 'Buskerud' },
            { id: '34', navn: 'Innlandet' },
            { id: '39', navn: 'Vestfold' },
            { id: '40', navn: 'Telemark' },
            { id: '42', navn: 'Agder' },
            { id: '46', navn: 'Vestland' },
            { id: '50', navn: 'Trøndelag' },
            { id: '55', navn: 'Troms' },
            { id: '56', navn: 'Finnmark' },
        ],
        type_skole: [
            { id: 'BHG', navn: 'Barnehage' },
            { id: 'GS_1-10', navn: 'Grunnskole 1-10' },
            { id: 'GS_1-7', navn: 'Grunnskole 1-7' },
            { id: 'GS_8-10', navn: 'Grunnskole 8-10' },
            { id: 'VGS', navn: 'Videregående skole' },
            { id: 'FHS', navn: 'Folkehøgskole' },
        ],
        status: [
            { id: 'NY', navn: 'Ny', color: 'blue' }, { id: 'KONTAKTET', navn: 'Kontaktet', color: 'yellow' },
            { id: 'DELTAKER', navn: 'Deltaker', color: 'green' }, { id: 'IKKE_INT', navn: 'Ikke interessert', color: 'red' },
        ],
        rolle_kontaktperson: [
            { id: 'REKTOR', navn: 'Rektor' },
            { id: 'AVDELINGSLEDER', navn: 'Avdelingsleder' },
            { id: 'SOSIALLAERER', navn: 'Sosiallærer' },
            { id: 'RAADGIVER', navn: 'Rådgiver' },
            { id: 'AKS_SFO', navn: 'AKS/SFO' },
            { id: 'LAERER', navn: 'Lærer' },
            { id: 'ELEVRAAD', navn: 'Elevråd' },
            { id: 'ANDRE', navn: 'Andre' },
        ],
        ansvarlig_tva: [
            { id: '1', navn: 'Martin TVA', epost: 'martin@tvaksjonen.no' },
            { id: '2', navn: 'Silje Fylkesleder', epost: 'silje@tvaksjonen.no' },
        ],
        aktivitet: [
            { id: 'SKOLELOP', navn: 'Skoleløp' }, { id: 'BOSSEBAERING', navn: 'Bøssebæring' },
            { id: 'KAKESALG', navn: 'Kakesalg' }, { id: 'ANNET', navn: 'Annet' },
        ],
        kanal: ['Telefon', 'E-post', 'Møte', 'SMS'],
    },
    schools: [
        {
            skole_id: '1', bedriftsnummer: '974589632', navn: 'Nordpolen Skole', epost: 'post@nordpolen.oslo.kommune.no',
            telefon: '22334455', adresse: 'Hans Nielsen Hauges gate 1, 0481 Oslo', type_skole_id: 'GS_1-10',
            fylke_id: '03', kommune_id: '0301', status_id: 'DELTAKER', ansvarlig_tva_id: '1',
        },
        {
            skole_id: '2', bedriftsnummer: '984521632', navn: 'Elvebakken VGS', epost: 'post@elvebakken.vgs.no',
            telefon: '22112233', adresse: 'Vestre Elvebakke 3, 0182 Oslo', type_skole_id: 'VGS',
            fylke_id: '03', kommune_id: '0301', status_id: 'KONTAKTET', ansvarlig_tva_id: '1',
        },
        {
            skole_id: '3', bedriftsnummer: '884521999', navn: 'Bergen Katedralskole', epost: 'post@katedralskolen.no',
            telefon: '55556666', adresse: 'Kong Oscars gate 36, 5017 Bergen', type_skole_id: 'VGS',
            fylke_id: '46', kommune_id: '4601', status_id: 'NY', ansvarlig_tva_id: '2',
        }
    ],
    contacts: [
        { kontaktperson_id: '101', skole_id: '1', navn: 'Per Hansen', rolle_k_id: 'REKTOR', epost: 'per@skole.no', telefon: '90000001', er_primar: true },
        { kontaktperson_id: '102', skole_id: '1', navn: 'Lise Berg', rolle_k_id: 'LAERER', epost: 'lise@skole.no', telefon: '90000002', er_primar: false },
        { kontaktperson_id: '201', skole_id: '2', navn: 'Kari Nordmann', rolle_k_id: 'INSPEKTOR', epost: 'kari@vgs.no', telefon: '90000003', er_primar: true },
    ],
    logs: [
        { kontakt_id: '1001', skole_id: '1', dato: '2025-09-01T10:00:00', oppsummering: 'Ringte rektor, veldig positiv til skoleløp i år.', ansvarlig_tva_id: '1', kanal: 'Telefon' },
    ],
    participation: [
        { deltakelse_id: '5001', skole_id: '1', arstall: 2024, aktivitet_id: 'SKOLELOP', resultat_innsamlet: 45000, resultat_annet: 'Stor entusiasme!' },
    ]
};

// --- HELPERS ---

const delay = (ms = 150) => new Promise(resolve => setTimeout(resolve, ms));

const getStored = (key, defaultVal) => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultVal;
};

const setStored = (key, val) => {
    localStorage.setItem(key, JSON.stringify(val));
};

// Initialize DB if empty
const initStorage = () => {
    // Always update lookups to reflect code changes (e.g. county splits)
    setStored(STORAGE_KEYS.LOOKUPS, SEED_DATA.lookups);

    if (!localStorage.getItem(STORAGE_KEYS.SCHOOLS)) {
        setStored(STORAGE_KEYS.SCHOOLS, SEED_DATA.schools);
        setStored(STORAGE_KEYS.CONTACTS, SEED_DATA.contacts);
        setStored(STORAGE_KEYS.LOGS, SEED_DATA.logs);
        setStored(STORAGE_KEYS.PARTICIPATION, SEED_DATA.participation);
    }
};

export const storageService = {

    // --- LOOKUPS ---
    getLookups: async () => {
        // Fetch dynamic lookups from DB
        const { data: responsiblePersons, error } = await supabase
            .from('responsible_persons')
            .select('*')
            .order('navn');

        const lookups = { ...SEED_DATA.lookups };

        if (!error && responsiblePersons && responsiblePersons.length > 0) {
            lookups.ansvarlig_tva = responsiblePersons.map(p => ({
                id: p.id,
                navn: p.navn,
                epost: p.epost
            }));
        }

        return lookups;
    },

    // --- RESPONSIBLE PERSONS ---
    saveResponsiblePerson: async (person) => {
        const { data, error } = await supabase
            .from('responsible_persons')
            .insert(person)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    deleteResponsiblePerson: async (id) => {
        const { error } = await supabase
            .from('responsible_persons')
            .delete()
            .eq('id', id);
        if (error) throw error;
    },

    // --- SCHOOLS ---
    getSchools: async (filters = {}) => {
        let query = supabase.from('schools').select('*');

        if (filters.fylke_id) query = query.eq('fylke_id', filters.fylke_id); // Ensure DB column matches (fylke_id vs fylkesnummer)
        // Note: checking schema, we used 'fylkesnummer' in create table, but app uses 'fylke_id'. 
        // We should standardise. Let's assume we mapped 'fylkesnummer' -> 'fylke_id' in DB or vice versa.
        // For safety, let's use the column names from SQL script: fylkesnummer, status_id, type_skole_id.
        // BUT, the filters passed from UI might use 'fylke_id'. 

        // Let's adjust filter logic to match SQL schema:
        if (filters.fylke_id) query = query.eq('fylkesnummer', filters.fylke_id);
        if (filters.status_id) query = query.eq('status_id', filters.status_id);
        if (filters.type_skole_id) query = query.eq('type_skole_id', filters.type_skole_id);
        if (filters.search) {
            query = query.ilike('navn', `%${filters.search}%`);
        }

        const { data: schools, error } = await query;

        if (error) {
            console.error('Error fetching schools:', error);
            return [];
        }

        const lookups = SEED_DATA.lookups;
        const municipalities = await geoService.getMunicipalities();

        return schools.map(s => ({
            ...s,
            skole_id: s.id.toString(), // App expects string IDs usually
            fylke_id: s.fylkesnummer, // Map back for app consistency
            kommune_id: s.kommunenummer,
            fylke_navn: lookups.fylker.find(f => f.id === s.fylkesnummer)?.navn,
            kommune_navn: municipalities.find(k => k.kommunenummer === s.kommunenummer)?.kommunenavn || 'Ukjent',
            status_obj: lookups.status.find(st => st.id === s.status_id),
            ansvarlig_navn: lookups.ansvarlig_tva.find(a => a.id === s.ansvarlig_tva_id)?.navn
        }));
    },

    getSchoolById: async (id) => {
        // id is likely passed as string, DB uses bigint. Supabase handles auto-conversion often, but be careful.
        const { data: school, error } = await supabase
            .from('schools')
            .select('*')
            .eq('id', id)
            .single();

        if (error) {
            console.error('Error fetching school:', error);
            return null;
        }

        const lookups = SEED_DATA.lookups;
        const municipalities = await geoService.getMunicipalities(); // Needed? Maybe for kommune name.

        return {
            ...school,
            skole_id: school.id.toString(),
            fylke_id: school.fylkesnummer,
            kommune_id: school.kommunenummer,
            fylke_navn: lookups.fylker.find(f => f.id === school.fylkesnummer)?.navn,
            type_skole_navn: lookups.type_skole.find(t => t.id === school.type_skole_id)?.navn,
            status_obj: lookups.status.find(st => st.id === school.status_id),
            ansvarlig_navn: lookups.ansvarlig_tva.find(a => a.id === school.ansvarlig_tva_id)?.navn
        };
    },

    saveSchool: async (school) => {
        // Map app fields to DB columns
        const dbSchool = {
            navn: school.navn,
            kommunenummer: school.kommune_id,
            fylkesnummer: school.fylke_id, // Ensure we map updated field if changed
            organisasjonsnummer: school.organisasjonsnummer,
            bedriftsnummer: school.bedriftsnummer,
            postnummer: school.postnummer,
            poststed: school.poststed,
            adresse: school.adresse,
            telefon: school.telefon,
            epost: school.epost,
            type_skole_id: school.type_skole_id,
            status_id: school.status_id,
            ansvarlig_tva_id: school.ansvarlig_tva_id
        };

        if (school.skole_id) {
            // Update
            const { data, error } = await supabase
                .from('schools')
                .update(dbSchool)
                .eq('id', school.skole_id)
                .select()
                .single();

            if (error) throw error;
            return { ...data, skole_id: data.id.toString() };
        } else {
            // Insert
            // We need an ID strategy. Current DB schema says 'id bigint primary key'.
            // If not serial/autoincrement, we must provide it. 
            // The SQL script said: id bigint primary key. It did NOT say generated by default.
            // So we must generate one. Using Date.now() is... risky for scaling but okay for single user demo.
            // Better to allow Supabase to auto-gen if we changed schema to generated by default.
            // Assuming user ran the script exactly: "id bigint primary key".
            // Let's generate a random bigint-like number or keep using existing API IDs logic if possible.
            // For new schools created in UI, we need an ID.
            const newId = school.skole_id || Date.now();

            const { data, error } = await supabase
                .from('schools')
                .insert({ ...dbSchool, id: newId })
                .select()
                .single();

            if (error) throw error;
            return { ...data, skole_id: data.id.toString() };
        }
    },

    updateSchoolAnsvarlig: async (schoolId, ansvarligId) => {
        const { data, error } = await supabase
            .from('schools')
            .update({ ansvarlig_tva_id: ansvarligId })
            .eq('id', schoolId)
            .select()
            .single();

        if (error) throw error;
        return { ...data, skole_id: data.id.toString() };
    },

    deleteSchool: async (id) => {
        const { error } = await supabase
            .from('schools')
            .delete()
            .eq('id', id);
        if (error) throw error;
    },

    // --- CONTACTS ---
    getAllContacts: async (filters = {}) => {
        let query = supabase.from('contacts').select(`
            *,
            schools (
                navn,
                bedriftsnummer,
                fylkesnummer,
                kommunenummer,
                type_skole_id,
                status_id
            )
        `);

        // Apply filters (requires checking joined school fields)
        // Supabase filtering on joined tables: !inner implies filtering by related table
        if (filters.fylke_id) query = query.eq('schools.fylkesnummer', filters.fylke_id);
        if (filters.status_id) query = query.eq('schools.status_id', filters.status_id);

        const { data: contacts, error } = await query;
        if (error) {
            console.error("Error fetching contacts:", error);
            return [];
        }

        const lookups = SEED_DATA.lookups;
        const municipalities = await geoService.getMunicipalities();

        return contacts.map(c => {
            const school = c.schools; // Joined data
            return {
                ...c,
                kontaktperson_id: c.id,
                skole_navn: school?.navn,
                skole_bedriftsnummer: school?.bedriftsnummer,
                fylke_id: school?.fylkesnummer,
                fylke_navn: lookups.fylker.find(f => f.id === school?.fylkesnummer)?.navn,
                kommune_navn: municipalities.find(k => k.kommunenummer === school?.kommunenummer)?.kommunenavn || 'Ukjent',
                type_skole_id: school?.type_skole_id,
                type_skole_navn: lookups.type_skole.find(t => t.id === school?.type_skole_id)?.navn,
                status_id: school?.status_id,
                status_obj: lookups.status.find(s => s.id === school?.status_id),
                rolle_navn: lookups.rolle_kontaktperson.find(r => r.id === c.rolle_k_id)?.navn
            };
        });
    },

    getContacts: async (skoleId) => {
        const { data: contacts, error } = await supabase
            .from('contacts')
            .select('*')
            .eq('skole_id', skoleId);

        if (error) {
            console.error(error);
            return [];
        }

        const lookups = SEED_DATA.lookups;
        return contacts.map(c => ({
            ...c,
            kontaktperson_id: c.id,
            rolle_navn: lookups.rolle_kontaktperson.find(r => r.id === c.rolle_k_id)?.navn
        }));
    },

    saveContact: async (contact) => {
        const dbContact = {
            skole_id: contact.skole_id,
            navn: contact.navn,
            rolle_k_id: contact.rolle_k_id,
            telefon: contact.telefon,
            epost: contact.epost,
            er_primar: contact.er_primar
        };

        if (contact.kontaktperson_id) {
            // Update
            const { data, error } = await supabase
                .from('contacts')
                .update(dbContact)
                .eq('id', contact.kontaktperson_id)
                .select()
                .single();
            if (error) throw error;
            return { ...data, kontaktperson_id: data.id };
        } else {
            // Insert
            const { data, error } = await supabase
                .from('contacts')
                .insert(dbContact)
                .select()
                .single();
            if (error) throw error;
            return { ...data, kontaktperson_id: data.id };
        }
    },

    deleteContact: async (id) => {
        const { error } = await supabase.from('contacts').delete().eq('id', id);
        if (error) throw error;
    },

    // --- LOGS ---
    getLogs: async (skoleId) => {
        const { data: logs, error } = await supabase
            .from('logs')
            .select('*, contacts(navn)')
            .eq('skole_id', skoleId)
            .order('dato', { ascending: false });

        if (error) return [];

        return logs.map(l => ({
            ...l,
            kontakt_navn: l.contacts?.navn || 'Ukjent'
        }));
    },

    saveLog: async (logEntry) => {
        // Need to ensure logEntry fields match DB columns
        const dbLog = {
            skole_id: logEntry.skole_id,
            // kontakt_id: logEntry.kontakt_id, // If you have this linking to specific contact
            type: logEntry.type,
            tekst: logEntry.tekst || logEntry.oppsummering, // Map 'oppsummering' to 'tekst'
            kanal: logEntry.kanal,
            ansvarlig_tva_id: logEntry.ansvarlig_tva_id,
            dato: logEntry.dato || new Date().toISOString()
        };

        const { data, error } = await supabase.from('logs').insert(dbLog).select().single();
        if (error) throw error;
        return data;
    },

    // --- PARTICIPATION ---
    getParticipation: async (skoleId) => {
        const { data: parts, error } = await supabase
            .from('participation')
            .select('*')
            .eq('skole_id', skoleId)
            .order('arstall', { ascending: false });

        if (error) return [];

        const lookups = SEED_DATA.lookups;
        return parts.map(p => ({
            ...p,
            deltakelse_id: p.id,
            aktivitet_navn: lookups.aktivitet.find(a => a.id === p.aktivitet_id)?.navn
        }));
    },

    saveParticipation: async (participation) => {
        const dbPart = {
            skole_id: participation.skole_id,
            arstall: participation.arstall,
            aktivitet_id: participation.aktivitet_id, // Ensure this maps from 'aktivitet' if needed
            resultat_innsamlet: participation.resultat_innsamlet,
            resultat_annet: participation.resultat_annet
        };
        // Fix for Activity ID mapping if UI uses 'aktivitet' prop instead of 'aktivitet_id'
        if (participation.aktivitet && !dbPart.aktivitet_id) dbPart.aktivitet_id = participation.aktivitet;

        if (participation.deltakelse_id) {
            const { data, error } = await supabase
                .from('participation')
                .update(dbPart)
                .eq('id', participation.deltakelse_id)
                .select()
                .single();
            if (error) throw error;
            return { ...data, deltakelse_id: data.id };
        } else {
            const { data, error } = await supabase
                .from('participation')
                .insert(dbPart)
                .select()
                .single();
            if (error) throw error;
            return { ...data, deltakelse_id: data.id };
        }
    },

    deleteParticipation: async (id) => {
        const { error } = await supabase.from('participation').delete().eq('id', id);
        if (error) throw error;
    }
};
