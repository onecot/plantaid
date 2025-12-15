const API_BASE = import.meta.env.VITE_API_URL
  || (import.meta.env.DEV
    ? 'http://localhost:3000'
    : 'https://plant-aid-server-peach.vercel.app')

export { API_BASE }
