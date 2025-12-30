export const palette = {
  horizon: '#f7f3ed',
  canvas: '#eef6fb',
  accent: '#7ec4a3',
  accentSoft: '#c6e5d1',
  lilac: '#c9b2ec',
  tide: '#4c91bd',
  ink: '#303646',
  whisper: '#ffffff',
};

export const radii = {
  card: '1.5rem',
  panel: '2rem',
  pill: '999px',
};

export const shadows = {
  floating: '0 25px 60px -35px rgba(56, 87, 123, 0.45)',
  focus: '0 0 0 6px rgba(126, 196, 163, 0.25)',
};

export const gradients = {
  primary: 'linear-gradient(135deg, #a7d2ec 0%, #c9b2ec 50%, #fdf3c8 100%)',
  button: 'linear-gradient(135deg, #7ec4a3, #a7d2ec)',
};

export const motion = {
  spring: { type: 'spring', stiffness: 120, damping: 16 },
  fadeIn: { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6 } },
};
