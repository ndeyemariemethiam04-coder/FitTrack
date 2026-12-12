import { useCallback, useMemo, useState } from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { useWorkouts } from '../context/WorkoutsContext';
import { useNutrition } from '../context/NutritionContext';
import { Screen, Card, Chip, Bars, Empty } from '../components/ui';
import { colors, s } from '../theme';
import { dayKey } from '../utils/helpers';

function Stat({ icon, color, value, label }) {
  return (
    <View style={[s.card, { flex: 1, marginRight: 8, alignItems: 'center', marginBottom: 14 }]}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800', marginTop: 6 }}>{value}</Text>
      <Text style={s.sub}>{label}</Text>
    </View>
  );
}

export default function ProgressScreen() {
  const { workouts, loading, refresh } = useWorkouts();
  const { meals } = useNutrition();
  const [selected, setSelected] = useState(null);
  const [steps, setSteps] = useState([]);

  useFocusEffect(
    useCallback(() => {
      supabase.from('daily_steps').select('day,steps').order('day', { ascending: false }).limit(7)
        .then(({ data }) => setSteps((data ?? []).reverse().map((r) => ({ label: r.day.slice(8), value: r.steps }))));
    }, [])
  );

  const exercises = useMemo(() => [...new Set(workouts.map((w) => w.exercise))], [workouts]);
  const current = selected ?? exercises[0];

  const weekAgo = Date.now() - 7 * 864e5;
  const weekWorkouts = workouts.filter((w) => new Date(w.created_at) > weekAgo);
  const weekVolume = weekWorkouts.reduce((a, w) => a + (w.sets || 0) * (w.reps || 0) * (Number(w.weight_kg) || 0), 0);

  const series = useMemo(
    () =>
      workouts
        .filter((w) => w.exercise === current)
        .slice(0, 10)
        .reverse()
        .map((w) => {
          const d = new Date(w.created_at);
          return { label: `${d.getDate()}/${d.getMonth() + 1}`, value: (w.sets || 1) * (w.reps || 1) * (Number(w.weight_kg) || 1) };
        }),
    [workouts, current]
  );
  const best = Math.max(0, ...workouts.filter((w) => w.exercise === current).map((w) => Number(w.weight_kg) || 0));

  const proteinSeries = [...Array(7)].map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 864e5);
    const k = dayKey(d);
    return {
      label: String(d.getDate()),
      value: meals.filter((m) => dayKey(m.created_at) === k).reduce((a, m) => a + Number(m.protein_g), 0),
    };
  });

  return (
    <Screen onRefresh={refresh} refreshing={loading}>
      <Text style={[s.h1, { marginBottom: 14 }]}>Progress</Text>

      <View style={{ flexDirection: 'row' }}>
        <Stat icon="barbell" color={colors.accent} value={workouts.length} label="Total sets logged" />
        <Stat icon="calendar" color={colors.carbs} value={weekWorkouts.length} label="This week" />
        <Stat icon="trending-up" color={colors.protein} value={weekVolume >= 1000 ? `${(weekVolume / 1000).toFixed(1)}k` : Math.round(weekVolume)} label="Volume (kg)" />
      </View>

      <Card>
        <Text style={s.h2}>Strength</Text>
        {exercises.length === 0 ? (
          <Empty text="Log a workout to see your progress." />
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginVertical: 12 }}>
              {exercises.map((e) => (
                <Chip key={e} label={e} active={current === e} onPress={() => setSelected(e)} />
              ))}
            </ScrollView>
            <Text style={s.sub}>Volume per session (sets × reps × kg)</Text>
            <Bars data={series} />
            {best > 0 && <Text style={{ color: colors.accent, marginTop: 12, fontWeight: '700' }}>🏆 Best weight: {best} kg</Text>}
          </>
        )}
      </Card>

      <Card>
        <Text style={s.h2}>Steps</Text>
        <Text style={s.sub}>Last 7 days</Text>
        {steps.length > 0 ? <Bars data={steps} color={colors.carbs} /> : <Empty icon="footsteps-outline" text="No step data yet." />}
      </Card>

      <Card>
        <Text style={s.h2}>Protein</Text>
        <Text style={s.sub}>Grams per day, last 7 days</Text>
        <Bars data={proteinSeries} color={colors.protein} />
      </Card>
    </Screen>
  );
}