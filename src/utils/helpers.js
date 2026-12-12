export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export const isToday = (d) => dayKey(d) === dayKey(new Date());

export const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

export const fmtDay = (d) => {
  if (isToday(d)) return 'Today';
  if (dayKey(d) === dayKey(Date.now() - 864e5)) return 'Yesterday';
  return new Date(d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
};

export const fmtSet = (w) =>
  [
    w.sets && `${w.sets}×${w.reps ?? '?'}`,
    w.weight_kg && `${w.weight_kg} kg`,
    w.duration_min && `${w.duration_min} min`,
  ].filter(Boolean).join(' · ');
