import { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useWorkouts } from '../context/WorkoutsContext';
import { Screen, Card, Chip, Segmented, Field, Btn, Sheet, Empty } from '../components/ui';
import { EXERCISES, MUSCLES, MUSCLE_ICON } from '../data/exercises';
import { colors, s } from '../theme';
import { dayKey, fmtDay, fmtSet } from '../utils/helpers';

function LogSheet({ exercise, last, onClose, onSave }) {
  const strength = exercise.type === 'strength';
  const [sets, setSets] = useState(last?.sets ? String(last.sets) : '');
  const [reps, setReps] = useState(last?.reps ? String(last.reps) : '');
  const [weight, setWeight] = useState(last?.weight_kg ? String(last.weight_kg) : '');
  const [duration, setDuration] = useState(last?.duration_min ? String(last.duration_min) : '');

  return (
    <Sheet visible onClose={onClose} title={exercise.name}>
      <Text style={[s.sub, { marginBottom: 14 }]}>
        {exercise.muscle} · {exercise.equipment}
        {last ? `   |   Last: ${fmtSet(last)}` : ''}
      </Text>
      {strength ? (
        <View style={s.row}>
          <Field label="Sets" style={{ flex: 1, marginRight: 8 }} keyboardType="numeric" value={sets} onChangeText={setSets} placeholder="3" />
          <Field label="Reps" style={{ flex: 1, marginRight: 8 }} keyboardType="numeric" value={reps} onChangeText={setReps} placeholder="10" />
          <Field label="Kg" style={{ flex: 1 }} keyboardType="decimal-pad" value={weight} onChangeText={setWeight} placeholder="40" />
        </View>
      ) : (
        <Field label="Duration (min)" keyboardType="numeric" value={duration} onChangeText={setDuration} placeholder="30" />
      )}
      <Btn
        title="Save"
        icon="checkmark"
        onPress={() =>
          onSave(exercise, {
            sets: strength ? Number(sets) || null : null,
            reps: strength ? Number(reps) || null : null,
            weight_kg: strength ? Number(weight) || null : null,
            duration_min: !strength ? Number(duration) || null : null,
          })
        }
      />
    </Sheet>
  );
}

export default function WorkoutScreen() {
  const { workouts, loading, refresh, addWorkout, removeWorkout } = useWorkouts();
  const [tab, setTab] = useState('Exercises');
  const [muscle, setMuscle] = useState('All');
  const [q, setQ] = useState('');
  const [active, setActive] = useState(null);

  const list = useMemo(
    () =>
      EXERCISES.filter(
        (e) => (muscle === 'All' || e.muscle === muscle) && e.name.toLowerCase().includes(q.trim().toLowerCase())
      ),
    [muscle, q]
  );

  const groups = useMemo(() => {
    const m = {};
    workouts.forEach((w) => {
      const k = dayKey(w.created_at);
      if (!m[k]) m[k] = [];
      m[k].push(w);
    });
    return Object.entries(m);
  }, [workouts]);

  const lastOf = (name) => workouts.find((w) => w.exercise === name); // newest first

  const handleSave = async (ex, values) => {
    if (ex.type === 'strength' && !values.sets && !values.reps) return Alert.alert('Add sets and reps');
    if (ex.type !== 'strength' && !values.duration_min) return Alert.alert('Add a duration');

    const prevBest = Math.max(0, ...workouts.filter((w) => w.exercise === ex.name).map((w) => Number(w.weight_kg) || 0));
    const { error } = await addWorkout({ exercise: ex.name, ...values });
    if (error) return Alert.alert('Error', error.message);
    setActive(null);
    if (values.weight_kg && prevBest > 0 && values.weight_kg > prevBest) {
      Alert.alert('New personal record 🏆', `${ex.name}: ${values.weight_kg} kg (previous best ${prevBest} kg)`);
    }
  };

  const confirmRemove = (id) =>
    Alert.alert('Delete this entry?', '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeWorkout(id) },
    ]);

  return (
    <Screen onRefresh={refresh} refreshing={loading}>
      <Text style={[s.h1, { marginBottom: 14 }]}>Workout</Text>
      <Segmented options={['Exercises', 'History']} value={tab} onChange={setTab} />

      {tab === 'Exercises' ? (
        <>
          <Field placeholder="Search exercises..." value={q} onChangeText={setQ} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
            {['All', ...MUSCLES].map((m) => (
              <Chip key={m} label={m} active={muscle === m} onPress={() => setMuscle(m)} />
            ))}
          </ScrollView>

          <Card style={{ paddingVertical: 4 }}>
            {list.length === 0 && <Empty text="No exercise found." />}
            {list.map((e, idx) => {
              const last = lastOf(e.name);
              return (
                <Pressable key={e.name} onPress={() => setActive(e)} style={[s.listRow, idx === 0 && { borderTopWidth: 0 }]}>
                  <View style={s.iconBubble}>
                    <Ionicons name={MUSCLE_ICON[e.muscle]} size={20} color={colors.accent} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={s.text}>{e.name}</Text>
                    <Text style={s.sub}>{e.muscle} · {e.equipment}</Text>
                    {last && <Text style={{ color: colors.accent, fontSize: 12, marginTop: 2 }}>Last: {fmtSet(last)}</Text>}
                  </View>
                  <Ionicons name="add-circle" size={28} color={colors.accent} />
                </Pressable>
              );
            })}
          </Card>
        </>
      ) : groups.length === 0 ? (
        <Card><Empty text="No workouts yet. Pick an exercise to get started." /></Card>
      ) : (
        groups.map(([k, items]) => (
          <Card key={k}>
            <View style={s.between}>
              <Text style={s.h2}>{fmtDay(items[0].created_at)}</Text>
              <Text style={s.sub}>{items.length} {items.length === 1 ? 'entry' : 'entries'}</Text>
            </View>
            {items.map((w) => (
              <View key={w.id} style={[s.listRow, { marginTop: 10 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.text}>{w.exercise}</Text>
                  <Text style={s.sub}>{fmtSet(w)}</Text>
                </View>
                <Pressable onPress={() => confirmRemove(w.id)} hitSlop={10}>
                  <Ionicons name="trash-outline" size={20} color={colors.danger} />
                </Pressable>
              </View>
            ))}
          </Card>
        ))
      )}

      {active && (
        <LogSheet key={active.name} exercise={active} last={lastOf(active.name)} onClose={() => setActive(null)} onSave={handleSave} />
      )}
    </Screen>
  );
}