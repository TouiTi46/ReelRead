
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import MainTabNavigator from './MainTabNavigator';
import DetailsScreen from '../screens/details/DetailsScreen';
import ReviewScreen from '../screens/reviews/ReviewScreen';

const Stack = createNativeStackNavigator();

export default function MainNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="MainTabs"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Details"
        component={DetailsScreen}
        options={{ title: 'Details' }}
      />

      <Stack.Screen
        name="Review"
        component={ReviewScreen}
        options={{ title: 'Write a Review' }}
      />
    </Stack.Navigator>
  );
}
