export const CITY_CONFIG = {
  kalaburagi: {
    name: 'Kalaburagi (Gulbarga)',
    state: 'Karnataka',
    country: 'India',
    center: [
      parseFloat(import.meta.env.VITE_DEFAULT_LAT) || 17.3297,
      parseFloat(import.meta.env.VITE_DEFAULT_LNG) || 76.8343,
    ],
    zoom: parseInt(import.meta.env.VITE_DEFAULT_ZOOM, 10) || 13,
    areas: [
      'Sedam Road',
      'Super Market',
      'Station Road',
      'Jewargi Road',
      'Aland Road',
      'MSK Mill Road',
      'Timmapuri Circle',
      'Jagat Circle',
      'Sardar Vallabhbhai Patel Chowk',
      'Nehru Gunj',
      'Gubbi Colony',
      'NGO Colony',
      'Shakti Nagar',
      'Brahmapur',
      'Khaja Bazaar',
      'Aiwan-e-Shahi',
      'Humnabad Ring Road',
      'Court Road',
      'Other Area',
    ],
  },
};

export const ACTIVE_CITY = CITY_CONFIG.kalaburagi;

export const SEVERITY_CONFIG = {
  LOW: {
    label: 'Low',
    color: '#16a34a',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
    description: 'Small potholes or minor surface wear.',
  },
  MEDIUM: {
    label: 'Medium',
    color: '#f59e0b',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
    description: 'Moderate potholes with noticeable road damage.',
  },
  HIGH: {
    label: 'High',
    color: '#dc2626',
    bg: 'bg-red-50',
    text: 'text-red-700',
    border: 'border-red-200',
    dot: 'bg-red-500',
    description: 'Large or dangerous potholes requiring urgent attention.',
  },
};

export const STATUS_CONFIG = {
  PENDING: {
    label: 'Pending',
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-500',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    bg: 'bg-orange-50',
    text: 'text-orange-700',
    border: 'border-orange-200',
    dot: 'bg-orange-500',
  },
  RESOLVED: {
    label: 'Resolved',
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
};

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveImageUrl(path) {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${BACKEND_ORIGIN}${normalized}`;
}
