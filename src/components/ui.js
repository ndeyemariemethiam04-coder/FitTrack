import {
  View, Text, Pressable, ScrollView, RefreshControl, Modal,
  KeyboardAvoidingView, Platform, TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { colors, s } from '../theme';

export function Screen({ children, onRefresh, refreshing = false }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={[s.content, { paddingTop: insets.top + 12 }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} /> : undefined
      }
    >
      {children}
    </ScrollView>
  );
}

export const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;

export function Btn({ title, onPress, icon, style, disabled }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[s.btn, disabled && { opacity: 0.5 }, style]}>
      {icon && <Ionicons name={icon} size={20} color="#04130a" style={{ marginRight: 8 }} />}
      <Text style={s.btnText}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipOn]}>
      <Text style={[s.chipText, active && { color: '#04130a' }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <View style={s.segment}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[s.segItem, value === o && s.segOn]}>
          <Text style={[s.segText, value === o && { color: '#04130a' }]}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function Field({ label, style, ...props }) {
  return (
    <View style={style}>
      {label && <Text style={s.fieldLabel}>{label}</Text>}
      <TextInput placeholderTextColor={colors.sub} style={s.input} {...props} />
    </View>
  );
}

export function Empty({ icon = 'barbell-outline', text }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 24 }}>
      <Ionicons name={icon} size={36} color={colors.sub} />
      <Text style={[s.sub, { marginTop: 8, textAlign: 'center' }]}>{text}</Text>
    </View>
  );
}

export function Ring({ value, goal, size = 120, stroke = 12, color = colors.accent, children }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.min(value / (goal || 1), 1);
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.card2} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${c}`} strokeDashoffset={c * (1 - pct)} strokeLinecap="round"
          rotation="-90" origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function Bar({ label, value, goal, color = colors.accent, unit = 'g' }) {
  const pct = Math.min(value / (goal || 1), 1) * 100;
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={s.between}>
        <Text style={s.text}>{label}</Text>
        <Text style={s.sub}>{Math.round(value)} / {Math.round(goal)} {unit}</Text>
      </View>
      <View style={s.track}>
        <View style={[s.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function Bars({ data, color = colors.accent, height = 110 }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: height + 36, marginTop: 12 }}>
      {data.map((d, i) => (
        <View key={i} style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ color: colors.sub, fontSize: 10, marginBottom: 4 }}>
            {d.value >= 1000 ? `${(d.value / 1000).toFixed(1)}k` : Math.round(d.value)}
          </Text>
          <View
            style={{
              width: '55%', height: Math.max(4, (d.value / max) * height), borderRadius: 6,
              backgroundColor: color, opacity: i === data.length - 1 ? 1 : 0.55,
            }}
          />
          <Text style={{ color: colors.sub, fontSize: 10, marginTop: 4 }}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}

export function Sheet({ visible, onClose, title, children }) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.65)' }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={s.sheet}>
          <View style={[s.between, { marginBottom: 14 }]}>
            <Text style={s.h1}>{title}</Text>
            <Pressable onPress={onClose} style={s.round}>
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
