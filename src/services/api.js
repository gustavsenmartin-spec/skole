const API_BASE_URL = '/api/Blimedfeed'; // Uses logic in vite.config.js proxy
const AUTH_HEADER = 'Basic bnJrOmIwaXBYNig1ejk4VQ=='; // nrk:b0ipX6(5z98U

const apiGet = async (endpoint, params = {}) => {
    // Use window.location.origin as base for relative URLs (proxy)
    const url = new URL(`${API_BASE_URL}${endpoint}`, window.location.origin);
    Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null && params[key] !== '') {
            url.searchParams.append(key, params[key]);
        }
    });

    try {
        const response = await fetch(url.toString(), {
            headers: {
                'Authorization': AUTH_HEADER,
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error Response:', errorText);
            throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText.substring(0, 100)}`);
        }

        return await response.json();
    } catch (error) {
        console.error('API Request Failed:', error);
        throw error;
    }
};

export const pingApi = async () => {
    return apiGet('/ping');
};

export const getTopBidrag = async (params) => {
    // params: orderby (price|date), fromdate, todate, pagesize, pagenumber
    return apiGet('/GetTopBidrag', { pagesize: 10, pagenumber: 1, ...params });
};

export const getTopBidragByFylke = async (fylkesnummer, params) => {
    // params: orderby, fromdate, todate, pagesize, pagenumber
    if (!fylkesnummer) throw new Error('Fylkesnummer is required');
    return apiGet('/GetTopBidragByFylke', { fylkesnummer, pagesize: 10, pagenumber: 1, ...params });
};

export const getAllByKommune = async (params) => {
    // params: orderby (price|averageamount|title), fromdate, todate, pagesize, pagenumber
    return apiGet('/GetAllByKommune', { pagesize: 1000, pagenumber: 1, ...params });
};

export const getByKommune = async (kommuneid, params) => {
    // params: orderby, fromdate, todate, pagesize, pagenumber
    if (!kommuneid) throw new Error('KommuneID is required');
    return apiGet('/GetByKommune', { kommuneid, pagesize: 10, pagenumber: 1, ...params });

};

export const getAllByFylke = async () => {
    return apiGet('/GetAllByFylke');
};
