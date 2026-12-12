import { useRef } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ProfileProvider } from './src/context/ProfileContext';
import { WorkoutsProvider } from './src/context/WorkoutsContext';
import { NutritionProvider } from './src/context/NutritionContext';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import NutritionScreen from './src/screens/NutritionScreen';
import ProgressScreen from './src/screens/ProgressScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { colors } from './src/theme';

const Tab = createBottomTabNavigator();

const ICONS = {
  Home: ['home', 'home-outline'],
  Workout: ['barbell', 'barbell-outline'],
  Nutrition: ['nutrition', 'nutrition-outline'],
  Progress: ['stats-chart', 'stats-chart-outline'],
  Profile: ['person', 'person-outline'],
};

function buildNavTheme(mode) {
  const base = mode === 'dark' ? DarkTheme : DefaultTheme;
  return {
    ...base,
    colors: { ...base.colors, background: colors.bg, card: colors.card, border: colors.border, primary: colors.accent, text: colors.text },
  };
}

function Root() {
  const { session, loading } = useAuth();
  const { mode } = useTheme();
  const navState = useRef(undefined); // keeps the current tab when the theme changes

  if (loading)
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  if (!session) {
    navState.current = undefined;
    return <AuthScreen />;
  }

  return (
    <ProfileProvider>
      <WorkoutsProvider>
        <NutritionProvider>
          <NavigationContainer
            key={mode}
            theme={buildNavTheme(mode)}
            initialState={navState.current}
            onStateChange={(st) => { navState.current = st; }}
          >
            <Tab.Navigator
              screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: colors.accent,
                tabBarInactiveTintColor: colors.sub,
                tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
                tabBarIcon: ({ focused, color, size }) => (
                  <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={size} color={color} />
                ),
              })}
            >
              <Tab.Screen name="Home" component={HomeScreen} />
              <Tab.Screen name="Workout" component={WorkoutScreen} />
              <Tab.Screen name="Nutrition" component={NutritionScreen} />
              <Tab.Screen name="Progress" component={ProgressScreen} />
              <Tab.Screen name="Profile" component={ProfileScreen} />
            </Tab.Navigator>
          </NavigationContainer>
        </NutritionProvider>
      </WorkoutsProvider>
    </ProfileProvider>
  );
}

function Shell() {
  const { mode } = useTheme();
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Root />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <Shell />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
