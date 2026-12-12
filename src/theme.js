import { StyleSheet } from 'react-native';

const dark = {
  bg: '#0b0f14',
  card: '#151b23',
  card2: '#1f2833',
  border: '#26303c',
  text: '#f1f5f9',
  sub: '#8b98a9',
  accent: '#22c55e',
  protein: '#f97316',
  carbs: '#3b82f6',
  fat: '#eab308',
  cal: '#a855f7',
  danger: '#ef4444',
};

const light = {
  bg: '#f3f5f9',
  card: '#ffffff',
  card2: '#eef1f6',
  border: '#e1e6ee',
  text: '#0f172a',
  sub: '#64748b',
  accent: '#16a34a',
  protein: '#ea580c',
  carbs: '#2563eb',
  fat: '#ca8a04',
  cal: '#9333ea',
  danger: '#dc2626',
};

// Mutable on purpose: applyTheme() swaps the values, then the UI is re-rendered.
export const colors = { ...dark };
export const s = {};

function makeStyles(mode) {
  const shadow =
    mode === 'light'
      ? { shadowColor: '#0f172a', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 }
      : {};
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: 16, paddingBottom: 40 },
    h1: { color: colors.text, fontSize: 28, fontWeight: '800' },
    h2: { color: colors.text, fontSize: 17, fontWeight: '700' },
    text: { color: colors.text, fontSize: 15 },
    sub: { color: colors.sub, fontSize: 13 },
    row: { flexDirection: 'row', alignItems: 'center' },
    between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    card: { backgroundColor: colors.card, borderRadius: 20, padding: 16, marginBottom: 14, borderWidth: 1, borderColor: colors.border, ...shadow },
    fieldLabel: { color: colors.sub, fontSize: 12, marginBottom: 6, marginLeft: 2 },
    input: { backgroundColor: colors.card2, color: colors.text, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
    btn: { backgroundColor: colors.accent, paddingVertical: 14, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
    btnText: { color: '#04130a', fontWeight: '800', fontSize: 16 },
    chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: colors.card2, marginRight: 8, borderWidth: 1, borderColor: colors.border },
    chipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
    chipText: { color: colors.text, fontWeight: '600' },
    segment: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 14, padding: 4, marginBottom: 14, borderWidth: 1, borderColor: colors.border },
    segItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 11 },
    segOn: { backgroundColor: colors.accent },
    segText: { color: colors.sub, fontWeight: '700' },
    track: { height: 8, borderRadius: 4, backgroundColor: colors.card2, marginTop: 6, overflow: 'hidden' },
    fill: { height: '100%', borderRadius: 4 },
    sheet: { backgroundColor: colors.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18, maxHeight: '88%', borderWidth: 1, borderColor: colors.border },
    iconBubble: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.card2, alignItems: 'center', justifyContent: 'center' },
    round: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.card2, alignItems: 'center', justifyContent: 'center' },
    addBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
    streak: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.card, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderColor: colors.border },
    streakText: { color: colors.text, fontWeight: '800', marginLeft: 6 },
    listRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border },
  });
}

export function applyTheme(mode) {
  Object.assign(colors, mode === 'light' ? light : dark);
  Object.assign(s, makeStyles(mode));
}

applyTheme('dark');
