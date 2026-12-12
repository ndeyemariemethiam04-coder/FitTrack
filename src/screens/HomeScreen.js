import { View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import { useWorkouts } from '../context/WorkoutsContext';
import { useNutrition } from '../context/NutritionContext';
import { usePedometer } from '../hooks/usePedometer';
import { Screen, Card, Ring, Bar, Btn, Empty } from '../components/ui';
import { colors, s } from '../theme';
import { dayKey, isToday, greeting, fmtSet } from '../utils/helpers';

export default function HomeScreen() {
  const nav = useNavigation();
  const { user } = useAuth();
  const { profile } = useProfile();
  const { steps, status } = usePedometer(user.id);
  const { workouts, loading, refresh } = useWorkouts();
  const { totals } = useNutrition();

  const name = profile?.display_name || user.email.split('@')[0];
  const goalSteps = profile?.goal_steps ?? 8000;
  const goalCal = profile?.goal_calories ?? 2200;
  const goalProtein = profile?.goal_protein ?? 120;

  const todays = workouts.filter((w) => isToday(w.created_at));
  const hasWorkout = (k) => workouts.some((w) => dayKey(w.created_at) === k);

  // streak: consecutive days with a workout (today may still be empty)
  let streak = 0;
  let i = 0;
  while (i < 400) {
    const k = dayKey(Date.now() - i * 864e5);
    if (hasWorkout(k)) streak++;
    else if (i > 0) break;
    i++;
  }

  const week = [...Array(7)].map((_, idx) => {
    const d = new Date(Date.now() - (6 - idx) * 864e5);
    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 1),
      done: hasWorkout(dayKey(d)),
      today: idx === 6,
    };
  });

  return (
    <Screen onRefresh={refresh} refreshing={loading}>
      <View style={[s.between, { marginBottom: 18 }]}>
        <View>
          <Text style={s.sub}>{greeting()}</Text>
          <Text style={s.h1}>{name} 👋</Text>
        </View>
        <View style={s.streak}>
          <Ionicons name="flame" size={18} color={colors.fat} />
          <Text style={s.streakText}>{streak}</Text>
        </View>
      </View>

      <Card>
        <View style={s.row}>
          <Ring value={steps} goal={goalSteps} size={130} stroke={13}>
            <Ionicons name="footsteps" size={18} color={colors.accent} />
            <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800' }}>{steps.toLocaleString()}</Text>
            <Text style={s.sub}>/ {goalSteps.toLocaleString()}</Text>
          </Ring>
          <View style={{ flex: 1, marginLeft: 18 }}>
            <Text style={s.h2}>Daily steps</Text>
            <Text style={[s.sub, { marginTop: 4 }]}>{status}</Text>
            <Text style={{ color: colors.accent, marginTop: 10, fontWeight: '700' }}>
              {Math.min(100, Math.round((steps / goalSteps) * 100))}% of goal
            </Text>
          </View>
        </View>
      </Card>

      <Card>
        <View style={[s.between, { marginBottom: 12 }]}>
          <Text style={s.h2}>Nutrition today</Text>
          <Text style={s.sub} onPress={() => nav.navigate('Nutrition')}>Open ›</Text>
        </View>
        <Bar label="Calories" value={totals.cal} goal={goalCal} color={colors.cal} unit="kcal" />
        <Bar label="Protein" value={totals.p} goal={goalProtein} color={colors.protein} />
      </Card>

      <Card>
        <Text style={[s.h2, { marginBottom: 12 }]}>This week</Text>
        <View style={s.between}>
          {week.map((d, idx) => (
            <View key={idx} style={{ alignItems: 'center' }}>
              <View
                style={{
                  width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: d.done ? colors.accent : colors.card2,
                  borderWidth: d.today ? 2 : 0, borderColor: colors.text,
                }}
              >
                {d.done && <Ionicons name="checkmark" size={18} color="#04130a" />}
              </View>
              <Text style={[s.sub, { marginTop: 6 }]}>{d.label}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={s.h2}>Today's workout</Text>
        {todays.length === 0 ? (
          <>
            <Empty text="No exercises logged yet today." />
            <Btn title="Start a workout" icon="add" onPress={() => nav.navigate('Workout')} />
          </>
        ) : (
          todays.map((w) => (
            <View key={w.id} style={s.listRow}>
              <View style={s.iconBubble}><Ionicons name="barbell" size={20} color={colors.accent} /></View>
              <View style={{ marginLeft: 12 }}>
                <Text style={s.text}>{w.exercise}</Text>
                <Text style={s.sub}>{fmtSet(w)}</Text>
              </View>
            </View>
          ))
        )}
      </Card>
    </Screen>
  );
}