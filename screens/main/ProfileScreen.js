
import { View, Text, Button, StyleSheet } from 'react-native';
import useAuthStore from '../../store/authStore';

export default function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Profile</Text>

      <Text style={styles.welcome}>
        Welcome, {user?.name || 'User'}!
      </Text>

      <Text style={styles.email}>
        {user?.email || 'No email available'}
      </Text>

      <View style={styles.button}>
        <Button
          title="Logout"
          color="#D32F2F"
          onPress={logout}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 25,
  },
  welcome: {
    fontSize: 20,
    marginBottom: 10,
  },
  email: {
    fontSize: 16,
    color: '#777777',
    marginBottom: 30,
  },
  button: {
    width: 180,
  },
});
