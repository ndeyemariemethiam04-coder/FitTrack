import { useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useProfile } from '../context/ProfileContext';
import { useNutrition } from '../context/NutritionContext';
import { Screen, Card, Ring, Bar, Segmented, Field, Btn, Sheet, Empty } from '../components/ui';
import { MEAL_TYPES, FOODS } from '../data/foods';
import { colors, s } from '../theme';

function AddMealSheet({ type, onClose, onAdd }) {
  const [mode, setMode] = useState('Quick add');
  const [f, setF] = useState({ name: '', cal: '', p: '', c: '', fat: '' });
  const set = (k) => (v) => setF((prev) => ({ ...prev, [k]: v }));
  const label = MEAL_TYPES.find((t) => t.key === type)?.label;

  const quick = (food) => {
    onAdd({ name: food.name, meal_type: type, calories: food.cal, protein_g: food.p, carbs_g: food.c, fat_g: food.f });
  };

  const custom = () => {
    if (!f.name.trim()) return Alert.alert('Give your meal a name');
    onAdd({
      name: f.name.trim(), meal_type: type,
      calories: Number(f.cal) || 0, protein_g: Number(f.p) || 0,
      carbs_g: Number(f.c) || 0, fat_g: Number(f.fat) || 0,
    });
  };

  return (
    <Sheet visible onClose={onClose} title={`Add to ${label}`}>
      <Segmented options={['Quick add', 'Custom']} value={mode} onChange={setMode} />
      {mode === 'Quick add' ? (
        FOODS.map((food, idx) => (
          <Pressable key={food.name} onPress={() => quick(food)} style={[s.listRow, idx === 0 && { borderTopWidth: 0 }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.text}>{food.name}</Text>
              <Text style={s.sub}>P {food.p}g · C {food.c}g · F {food.f}g</Text>
            </View>
            <Text style={{ color: colors.cal, fontWeight: '700', marginRight: 10 }}>{food.cal} kcal</Text>
            <Ionicons name="add-circle" size={26} color={colors.accent} />
          </Pressable>
        ))
      ) : (
        <>
          <Field label="Meal name" placeholder="e.g. Grilled fish" value={f.name} onChangeText={set('name')} />
          <View style={s.row}>
            <Field label="Calories" style={{ flex: 1, marginRight: 8 }} keyboardType="numeric" value={f.cal} onChangeText={set('cal')} placeholder="500" />
            <Field label="Protein g" style={{ flex: 1 }} keyboardType="decimal-pad" value={f.p} onChangeText={set('p')} placeholder="30" />
          </View>
          <View style={s.row}>
            <Field label="Carbs g" style={{ flex: 1, marginRight: 8 }} keyboardType="decimal-pad" value={f.c} onChangeText={set('c')} placeholder="50" />
            <Field label="Fat g" style={{ flex: 1 }} keyboardType="decimal-pad" value={f.fat} onChangeText={set('fat')} placeholder="15" />
          </View>
          <Btn title="Add meal" icon="checkmark" onPress={custom} />
        </>
      )}
    </Sheet>
  );
}

export default function NutritionScreen() {
  const { profile } = useProfile();
  const { todayMeals, totals, loading, refresh, addMeal, removeMeal } = useNutrition();
  const [addType, setAddType] = useState(null);

  const goalCal = profile?.goal_calories ?? 2200;
  const goalP = profile?.goal_protein ?? 120;
  const goalC = Math.round((goalCal * 0.45) / 4);
  const goalF = Math.round((goalCal * 0.25) / 9);
  const left = goalCal - totals.cal;

  const handleAdd = async (m) => {
    const { error } = await addMeal(m);
    if (error) return Alert.alert('Error', error.message);
    setAddType(null);
  };

  return (
    <Screen onRefresh={refresh} refreshing={loading}>
      <Text style={s.h1}>Nutrition</Text>
      <Text style={[s.sub, { marginBottom: 14 }]}>
        {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
      </Text>

      <Card>
        <View style={s.row}>
          <Ring value={totals.cal} goal={goalCal} size={124} stroke={12} color={colors.cal}>
            <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800' }}>{Math.abs(Math.round(left))}</Text>
            <Text style={s.sub}>kcal {left >= 0 ? 'left' : 'over'}</Text>
          </Ring>
          <View style={{ flex: 1, marginLeft: 18 }}>
            <Text style={s.sub}>Eaten</Text>
            <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800' }}>{Math.round(totals.cal)} kcal</Text>
            <Text style={[s.sub, { marginTop: 8 }]}>Goal</Text>
            <Text style={s.text}>{goalCal} kcal</Text>
          </View>
        </View>
        <View style={{ marginTop: 18 }}>
          <Bar label="Protein" value={totals.p} goal={goalP} color={colors.protein} />
          <Bar label="Carbs" value={totals.c} goal={goalC} color={colors.carbs} />
          <Bar label="Fat" value={totals.f} goal={goalF} color={colors.fat} />
        </View>
      </Card>

      {MEAL_TYPES.map((t) => {
        const items = todayMeals.filter((m) => m.meal_type === t.key);
        const kcal = items.reduce((a, m) => a + Number(m.calories), 0);
        return (
          <Card key={t.key}>
            <View style={s.between}>
              <View style={s.row}>
                <View style={s.iconBubble}><Ionicons name={t.icon} size={20} color={colors.accent} /></View>
                <View style={{ marginLeft: 12 }}>
                  <Text style={s.h2}>{t.label}</Text>
                  <Text style={s.sub}>{Math.round(kcal)} kcal</Text>
                </View>
              </View>
              <Pressable style={s.addBtn} onPress={() => setAddType(t.key)}>
                <Ionicons name="add" size={22} color="#04130a" />
              </Pressable>
            </View>
            {items.map((m) => (
              <View key={m.id} style={[s.listRow, { marginTop: 12 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.text}>{m.name}</Text>
                  <Text style={s.sub}>P {Math.round(m.protein_g)}g · C {Math.round(m.carbs_g)}g · F {Math.round(m.fat_g)}g</Text>
                </View>
                <Text style={{ color: colors.cal, fontWeight: '700', marginRight: 12 }}>{m.calories}</Text>
                <Pressable hitSlop={10} onPress={() => removeMeal(m.id)}>
                  <Ionicons name="trash-outline" size={19} color={colors.danger} />
                </Pressable>
              </View>
            ))}
          </Card>
        );
      })}

      {todayMeals.length === 0 && <Empty icon="restaurant-outline" text="Tap + on a meal to log what you ate." />}

      {addType && <AddMealSheet type={addType} onClose={() => setAddType(null)} onAdd={handleAdd} />}
    </Screen>
  );
}
