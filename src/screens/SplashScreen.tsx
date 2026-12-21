import React, { useEffect } from 'react';
import { View, ActivityIndicator, Image, Text, Alert, Linking } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { useAppDispatch } from '../store/hooks';
import { loadUserFromStorage } from '../store/slices/authSlice';
import { styles } from '../styles/SplashScreenStyles';
import api from '../services/api';

const APP_VERSION = '1.0.0';

const isVersionLower = (current: string, target: string): boolean => {
  const c = current.split('.').map(Number);
  const t = target.split('.').map(Number);
  for (let i = 0; i < Math.max(c.length, t.length); i++) {
    const cv = c[i] || 0;
    const tv = t[i] || 0;
    if (cv < tv) return true;
    if (cv > tv) return false;
  }
  return false;
};

const SplashScreen = () => {
  const navigation = useNavigation<any>();
  const dispatch = useAppDispatch();

  useEffect(() => {
    const proceedToApp = async () => {
      try {
        const resultAction = await dispatch(loadUserFromStorage());
        if (loadUserFromStorage.fulfilled.match(resultAction)) {
          const isProfileComplete = !!resultAction.payload.userInfo?.religion_id;
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: isProfileComplete ? 'Main' : 'ProfileSetup' }],
            })
          );
        } else {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            })
          );
        }
      } catch (e) {
        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: 'Login' }],
          })
        );
      }
    };

    const checkConfigAndBoot = async () => {
      try {
        const res = await api.get('/app-config', { timeout: 5000 });
        const config = res.data;

        if (config?.maintenance_mode) {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Maintenance', params: { message: config.maintenance_message } }],
            })
          );
          return;
        }

        const storeUrl =
          config?.play_store_url ||
          'https://play.google.com/store/apps/details?id=com.rajbharmatrimonial';

        if (config?.min_supported_version && isVersionLower(APP_VERSION, config.min_supported_version)) {
          Alert.alert(
            'Update Required',
            config.update_message || 'Please update the app to continue.',
            [
              {
                text: 'Update Now',
                onPress: () => Linking.openURL(storeUrl),
              },
            ],
            { cancelable: false }
          );
          return;
        }

        if (config?.latest_version && isVersionLower(APP_VERSION, config.latest_version)) {
          Alert.alert(
            'Update Available',
            config.update_message || 'A new version is available on Google Play.',
            [
              { text: 'Later', style: 'cancel', onPress: proceedToApp },
              {
                text: 'Update',
                onPress: () => {
                  Linking.openURL(storeUrl);
                  proceedToApp();
                },
              },
            ]
          );
          return;
        }
      } catch (e) {
        // Fail-open if offline or config endpoint unreachable
      }

      proceedToApp();
    };

    const timer = setTimeout(checkConfigAndBoot, 1500);
    return () => clearTimeout(timer);
  }, [navigation, dispatch]);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/logo.png')}
          style={{ width: 120, height: 120, resizeMode: 'contain', marginBottom: 20 }}
        />
        <Text style={styles.title}>Rajbhar Matrimonial</Text>
        <Text style={styles.tagline}>Find your perfect match today</Text>
      </View>
      <ActivityIndicator size="large" color="#E53935" style={styles.loader} />
    </View>
  );
};

export default SplashScreen;
