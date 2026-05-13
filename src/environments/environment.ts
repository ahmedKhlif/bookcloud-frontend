
const localHost = typeof window !== 'undefined' ? window.location.hostname || 'localhost' : 'localhost';

export const environment = {
  production: false,
  apiBaseUrl: localHost.includes('vercel.app') ? 'https://bookcloud-back-production.up.railway.app' : `http://${localHost}:8080`,
};
