import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View, Text } from 'react-native';

import { GameProvider } from './src/context/GameContext';
import HomeScreen     from './src/screens/HomeScreen';
import CaloriesScreen from './src/screens/CaloriesScreen';
import WorkoutScreen  from './src/screens/WorkoutScreen';
import RunningScreen  from './src/screens/RunningScreen';
import ReadingScreen  from './src/screens/ReadingScreen';
import RankingsScreen from './src/screens/RankingsScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Home:     '🏠',
  Calories: '🍎',
  Workout:  '🏋️',
  Running:  '🏃',
  Reading:  '📖',
  Rankings: '🏆',
};

function TabIcon({ icon, focused }) {
  return (
    <View style={[tabStyles.iconWrap, focused && tabStyles.iconWrapActive]}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
    </View>
  );
}

const tabStyles = StyleSheet.create({
  iconWrap: { padding: 4, borderRadius: 10 },
  iconWrapActive: { backgroundColor: 'rgba(79,70,229,0.15)' },
});

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <GameProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused }) => (
                <TabIcon icon={TAB_ICONS[route.name] || '●'} focused={focused} />
              ),
              tabBarStyle: {
                backgroundColor: '#0D0D1A',
                borderTopColor: '#1E293B',
                borderTopWidth: 1,
                paddingBottom: 8,
                paddingTop: 6,
                height: 72,
              },
              tabBarActiveTintColor: '#A78BFA',
              tabBarInactiveTintColor: '#4B5563',
              tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
              headerStyle: {
                backgroundColor: '#080B14',
                shadowColor: 'transparent',
                elevation: 0,
              },
              headerTintColor: '#F1F5F9',
              headerTitleStyle: { fontWeight: '800', fontSize: 20 },
            })}
          >
            <Tab.Screen
              name="Home"
              component={HomeScreen}
              options={{ headerTitle: 'HealthQuest ⚡' }}
            />
            <Tab.Screen
              name="Calories"
              component={CaloriesScreen}
              options={{ headerTitle: '🍎 Calories' }}
            />
            <Tab.Screen
              name="Workout"
              component={WorkoutScreen}
              options={{ headerTitle: '🏋️ Lifting' }}
            />
            <Tab.Screen
              name="Running"
              component={RunningScreen}
              options={{ headerTitle: '🏃 Running' }}
            />
            <Tab.Screen
              name="Reading"
              component={ReadingScreen}
              options={{ headerTitle: '📖 Reading' }}
            />
            <Tab.Screen
              name="Rankings"
              component={RankingsScreen}
              options={{ headerTitle: '🏆 Rankings' }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </GameProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
});
