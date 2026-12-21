
import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import useAuthStore from '../../store/authStore';

export default function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <View style={styles.container}>
      {/* Profile header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </Text>
        </View>

        <Text style={styles.name}>
          {user?.name || 'ReelRead User'}
        </Text>

        <Text style={styles.email}>
          {user?.email || 'No email available'}
        </Text>
      </View>

      {/* Account information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Account Information
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.label}>Full Name</Text>
          <Text style={styles.value}>
            {user?.name || 'Not available'}
          </Text>

          <View style={styles.separator} />

          <Text style={styles.label}>Email Address</Text>
          <Text style={styles.value}>
            {user?.email || 'Not available'}
          </Text>
        </View>
      </View>

      {/* App information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          About ReelRead
        </Text>

        <View style={styles.infoCard}>
          <Text style={styles.aboutText}>
            ReelRead is your space to discover movies and books,
            explore stories and share your opinions.
          </Text>

          <Text style={styles.version}>
            Version 1.0.0
          </Text>
        </View>
      </View>

      {/* Logout */}
      <TouchableOpacity
        style={styles.logoutButton}
        onPress={logout}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>
          Logout
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#141414',
    padding: 20,
  },

  header: {
    alignItems: 'center',
    marginVertical: 25,
  },

  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E50914',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  avatarText: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: 'bold',
  },

  name: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
  },

  email: {
    color: '#AAAAAA',
    fontSize: 14,
    marginTop: 5,
  },

  section: {
    marginTop: 20,
  },

  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },

  infoCard: {
    backgroundColor: '#242424',
    padding: 18,
    borderRadius: 12,
  },

  label: {
    color: '#AAAAAA',
    fontSize: 13,
  },

  value: {
    color: '#FFFFFF',
    fontSize: 15,
    marginTop: 5,
  },

  separator: {
    height: 1,
    backgroundColor: '#444444',
    marginVertical: 15,
  },

  aboutText: {
    color: '#CCCCCC',
    fontSize: 14,
    lineHeight: 21,
  },

  version: {
    color: '#777777',
    fontSize: 12,
    marginTop: 15,
  },

  logoutButton: {
    backgroundColor: '#E50914',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
  },

  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
