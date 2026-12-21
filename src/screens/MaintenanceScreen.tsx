import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation, CommonActions } from '@react-navigation/native';
import { Wrench } from 'lucide-react-native';
import { colors } from '../theme/colors';

const MaintenanceScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const message =
    route.params?.message ||
    'We are currently performing scheduled maintenance. Please check back shortly.';

  const handleRetry = () => {
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Splash' }],
      })
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconBox}>
          <Wrench size={42} color={colors.primary} />
        </View>
        <Text style={styles.title}>Under Maintenance</Text>
        <Text style={styles.message}>{message}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={handleRetry}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  iconBox: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 22, fontWeight: '700', color: colors.textDark, marginBottom: 10 },
  message: { fontSize: 15, color: colors.textLight, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  retryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});

export default MaintenanceScreen;
