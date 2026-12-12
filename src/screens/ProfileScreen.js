import { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as Notifications from 'expo-notifications';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useProfile } from '../context/ProfileContext';
import { useTheme } from '../context/ThemeContext';
import { clearPushToken } from '../lib/notifications';
import { Screen, Card, Btn } from '../components/ui';
import { colors, s } from '../theme';

function Stepper({ label, value, step, unit, min, onChange }) {
  return (
    <View style={[s.between, { paddingVertical: 10 }]}>
      <View>
        <Text style={s.text}>{label}</Text>
        <Text style={s.sub}>{value.toLocaleString()} {unit}</Text>
      </View>
      <View style={s.row}>
        <Pressable style={s.round} onPress={() => onChange(Math.max(min, value - step))}>
          <Ionicons name="remove" size={20} color={colors.text} />
        </Pressable>
        <Pressable style={[s.round, { marginLeft: 10 }]} onPress={() => onChange(value + step)}>
          <Ionicons name="add" size={20} color={colors.text} />
        </Pressable>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { profile, reload, updateProfile } = useProfile();
  const { isDark, toggle } = useTheme();
  const [reminder, setReminder] = useState(false);

  useFocusEffect(useCallback(() => { reload(); }, [reload]));

  useEffect(() => {
    Notifications.getAllScheduledNotificationsAsync().then((l) => setReminder(l.length > 0));
  }, []);

  const toggleReminder = async (on) => {
    if (!on) {
      await Notifications.cancelAllScheduledNotificationsAsync();
      return setReminder(false);
    }
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Time to train 🏋️', body: "Don't forget today's workout!" },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: 18, minute: 0 },
    });
    setReminder(true);
  };

  const logout = async () => {
    await clearPushToken(user.id);
    await signOut();
  };

  const name = profile?.display_name || user.email.split('@')[0];

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginBottom: 20 }}>
        <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 36, fontWeight: '800', color: '#04130a' }}>{name[0]?.toUpperCase()}</Text>
        </View>
        <Text style={[s.h1, { marginTop: 12 }]}>{name}</Text>
        <Text style={s.sub}>{user.email}</Text>
      </View>

      <Card>
        <Text style={s.h2}>Appearance</Text>
        <View style={[s.between, { paddingVertical: 12 }]}>
          <View style={s.row}>
            <View style={s.iconBubble}>
              <Ionicons name={isDark ? 'moon' : 'sunny'} size={20} color={colors.accent} />
            </View>
            <View style={{ marginLeft: 12 }}>
              <Text style={s.text}>Dark mode</Text>
              <Text style={s.sub}>{isDark ? 'Dark theme on' : 'Light theme on'}</Text>
            </View>
          </View>
          <Switch value={isDark} onValueChange={toggle} trackColor={{ true: colors.accent, false: colors.card2 }} />
        </View>
      </Card>

      <Card>
        <Text style={s.h2}>Daily goals</Text>
        <Stepper label="Steps" unit="steps" step={500} min={1000} value={profile?.goal_steps ?? 8000} onChange={(v) => updateProfile({ goal_steps: v })} />
        <Stepper label="Calories" unit="kcal" step={100} min={1000} value={profile?.goal_calories ?? 2200} onChange={(v) => updateProfile({ goal_calories: v })} />
        <Stepper label="Protein" unit="g" step={5} min={20} value={profile?.goal_protein ?? 120} onChange={(v) => updateProfile({ goal_protein: v })} />
      </Card>

      <Card>
        <Text style={s.h2}>Notifications</Text>
        <View style={[s.between, { paddingVertical: 12 }]}>
          <View style={{ flex: 1 }}>
            <Text style={s.text}>Daily reminder at 18:00</Text>
            <Text style={s.sub}>A local reminder to train</Text>
          </View>
          <Switch value={reminder} onValueChange={toggleReminder} trackColor={{ true: colors.accent, false: colors.card2 }} />
        </View>
        <View style={s.listRow}>
          <Ionicons name={profile?.expo_push_token ? 'checkmark-circle' : 'close-circle'} size={20} color={profile?.expo_push_token ? colors.accent : colors.sub} />
          <Text style={[s.text, { marginLeft: 10 }]}>
            Remote push: {profile?.expo_push_token ? 'enabled' : 'not registered (real device + dev build needed)'}
          </Text>
        </View>
      </Card>

      <Btn title="Log out" icon="log-out-outline" onPress={logout} style={{ backgroundColor: colors.danger }} />
    </Screen>
  );
}
