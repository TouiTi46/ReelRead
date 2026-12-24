import { StatusBar } from 'expo-status-bar';
import { DarkTheme, NavigationContainer } from '@react-navigation/native';

import RootNavigator from './navigation/RootNavigator';

const ReelReadTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: '#E50914',
    background: '#141414',
    card: '#141414',
    text: '#FFFFFF',
    border: '#242424',
    notification: '#E50914',
  },
};

export default function App() {
  return (
    <NavigationContainer theme={ReelReadTheme}>
      <RootNavigator />
      <StatusBar style="light" />
    </NavigationContainer>
  );
}
