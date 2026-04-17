import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { TouchableOpacity, Text } from 'react-native';
import { initDB } from './src/db/database';
import HomeScreen from './src/screens/HomeScreen';
import WorkoutScreen from './src/screens/WorkoutScreen';
import ExportScreen from './src/screens/ExportScreen';
import { colors } from './src/utils/theme';

const Stack = createNativeStackNavigator();

const DarkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.bg,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.primary,
  },
};

export default function App() {
  useEffect(() => { initDB(); }, []);

  return (
    <NavigationContainer theme={DarkTheme}>
      <StatusBar style="light" />
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={({ navigation }) => ({
            title: 'Workout Logger',
            headerRight: () => (
              <TouchableOpacity onPress={() => navigation.navigate('Export' as never)} style={{ marginRight: 4 }}>
                <Text style={{ fontSize: 22 }}>📤</Text>
              </TouchableOpacity>
            ),
          })}
        />
        <Stack.Screen name="Workout" component={WorkoutScreen} options={{ title: 'Тренировка' }} />
        <Stack.Screen name="Export" component={ExportScreen} options={{ title: 'Экспорт' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
