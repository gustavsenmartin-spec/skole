// specialized service for GeoNorge API
const BASE_URL = 'https://ws.geonorge.no/kommuneinfo/v1';

// Cache objects
let countiesCache = null;
let municipalitiesCache = null;

export const geoService = {
    // Fetch all counties
    getCounties: async () => {
        if (countiesCache) return countiesCache;
        try {
            const response = await fetch(`${BASE_URL}/fylker`);
            if (!response.ok) throw new Error('Failed to fetch counties');
            const data = await response.json();
            // Data format: [{ fylkesnummer: "03", fylkesnavn: "Oslo" }, ...]
            countiesCache = data.sort((a, b) => a.fylkesnavn.localeCompare(b.fylkesnavn));
            return countiesCache;
        } catch (error) {
            console.error('GeoService Error:', error);
            return [];
        }
    },

    // Fetch all municipalities
    getMunicipalities: async () => {
        if (municipalitiesCache) return municipalitiesCache;
        try {
            const response = await fetch(`${BASE_URL}/kommuner`);
            if (!response.ok) throw new Error('Failed to fetch municipalities');
            const data = await response.json();
            // Data format: [{ kommunenummer: "0301", kommunenavn: "Oslo", fylkesnavn: "Oslo", fylkesnummer: "03" }, ...]
            municipalitiesCache = data.sort((a, b) => a.kommunenavn.localeCompare(b.kommunenavn));
            return municipalitiesCache;
        } catch (error) {
            console.error('GeoService Error:', error);
            return [];
        }
    },

    // Get municipalities for a specific county
    getMunicipalitiesByCounty: async (fylkesnummer) => {
        const all = await geoService.getMunicipalities();
        if (!fylkesnummer) return [];
        // GeoNorge municipalities don't have fylkesnummer property. 
        // The first 2 digits of kommunenummer are the fylkesnummer.
        return all.filter(m => m.kommunenummer.startsWith(fylkesnummer));
    },

    // Get name of a municipality by ID
    getMunicipalityName: async (kommunenummer) => {
        const all = await geoService.getMunicipalities();
        const found = all.find(m => m.kommunenummer === kommunenummer);
        return found ? found.kommunenavn : '';
    },

    // Get name of a county by ID
    getCountyName: async (fylkesnummer) => {
        const all = await geoService.getCounties();
        const found = all.find(f => f.fylkesnummer === fylkesnummer);
        return found ? found.fylkesnavn : '';
    }
};
