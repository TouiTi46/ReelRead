import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainTabNavigator from './MainTabNavigator';
import DetailsScreen from '../screens/details/DetailsScreen';
import ReviewScreen from '../screens/reviews/ReviewScreen';

const Stack = createNativeStackNavigator();

export default function MainNavigator() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#141414' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: 'bold' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: '#141414' },
      }}
    >
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Details', headerBackTitle: 'Back' }}
      />

      <Stack.Screen
        name="Review"
        component={ReviewScreen}
        options={{ title: 'Write a Review', headerBackTitle: 'Back' }}
      />
    </Stack.Navigator>
  );
}
