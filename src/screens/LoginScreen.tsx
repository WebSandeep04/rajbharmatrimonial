import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StatusBar,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Eye, EyeOff } from 'lucide-react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { colors } from '../theme/colors';
import { typography } from '../theme/typography';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginWithGoogle, loginWithEmail } from '../store/slices/authSlice';
import { styles } from '../styles/LoginScreenStyles';

const LoginScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector(state => state.auth);

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: '117930909252-3qkj2mt82npkevtphenjb1mpadbcvprb.apps.googleusercontent.com',
    });
  }, []);

  const onGoogleButtonPress = async () => {
    try {
      const resultAction = await dispatch(loginWithGoogle());
      if (loginWithGoogle.fulfilled.match(resultAction)) {
        const user = resultAction.payload.userInfo;
        const isProfileComplete = !!user.religion_id;

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: isProfileComplete ? 'Main' : 'ProfileSetup' }],
          })
        );
      } else {
        if (resultAction.payload) {
          Alert.alert('Login Failed', resultAction.payload as string);
        }
      }
    } catch (error: any) {
      console.error('Unexpected login error:', error);
    }
  };

  const onEmailLoginPress = async () => {
    if (!email || !password) {
      Alert.alert('Validation Error', 'Please enter email and password.');
      return;
    }
    try {
      const resultAction = await dispatch(loginWithEmail({ email, password }));
      if (loginWithEmail.fulfilled.match(resultAction)) {
        const user = resultAction.payload.userInfo;
        const isProfileComplete = !!user.religion_id;

        navigation.dispatch(
          CommonActions.reset({
            index: 0,
            routes: [{ name: isProfileComplete ? 'Main' : 'ProfileSetup' }],
          })
        );
      } else {
        if (resultAction.payload) {
          Alert.alert('Login Failed', resultAction.payload as string);
        }
      }
    } catch (error: any) {
      console.error('Unexpected login error:', error);
    }
  };

  return (
    <LinearGradient
      colors={[colors.background, colors.background]}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar hidden={true} />

        <View style={styles.contentContainer}>
          {/* Header Section */}
          <View style={styles.header}>
            <Image
              source={require('../assets/logo.png')}
              style={{ width: 150, height: 150, resizeMode: 'contain', marginBottom: 15 }}
            />
            <Text style={typography.h2}>Welcome Back</Text>
            <Text style={styles.subtitle}>
              Sign in to continue your journey towards a meaningful relationship.
            </Text>
          </View>

          {/* Action Section */}
          <View style={styles.actionContainer}>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor={colors.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <View style={styles.passwordInputWrapper}>
                <TextInput
                  style={styles.passwordInputField}
                  placeholder="Password"
                  placeholderTextColor={colors.textLight}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                  {showPassword ? <EyeOff color={colors.textLight} size={20} /> : <Eye color={colors.textLight} size={20} />}
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, loading && styles.buttonDisabled]}
              onPress={onEmailLoginPress}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.primaryButtonText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword' as never)}>
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <View style={styles.orContainer}>
              <View style={styles.orLine} />
              <Text style={styles.orText}>OR</Text>
              <View style={styles.orLine} />
            </View>
            <TouchableOpacity
              style={[styles.googleButton, loading && styles.buttonDisabled]}
              onPress={onGoogleButtonPress}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <View style={styles.buttonContent}>
                  <View style={styles.gIconContainer}>
                    <Text style={styles.gText}>G</Text>
                  </View>
                  <Text style={styles.buttonText}>Continue with Google</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>By continuing, you agree to our </Text>
              <View style={styles.linksRow}>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert(
                      'Terms & Conditions',
                      'You must be at least 18 years old to use Rajbhar Matrimonial. You agree to provide accurate profile information and treat other members with respect. Harassment, spam, or inappropriate content may result in account suspension.'
                    )
                  }
                >
                  <Text style={styles.linkText}>Terms & Conditions</Text>
                </TouchableOpacity>
                <Text style={styles.footerText}> and </Text>
                <TouchableOpacity
                  onPress={() =>
                    Alert.alert(
                      'Privacy Policy',
                      'We collect your name, email, profile details, photos, and chat messages solely to provide matrimonial matching and messaging services. All data is encrypted in transit, and you can delete your account anytime from Profile → Delete Account.'
                    )
                  }
                >
                  <Text style={styles.linkText}>Privacy Policy</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

export default LoginScreen;
