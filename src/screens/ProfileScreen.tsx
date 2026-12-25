import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  Image, 
  ScrollView,
  Alert,
  ActivityIndicator,
  Modal,
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { Settings, Shield, Bell, HelpCircle, LogOut, ChevronRight, Plus, Trash2, Edit2, Heart, BadgeCheck } from 'lucide-react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import { colors } from '../theme/colors';
import { styles } from '../styles/ProfileScreenStyles';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logoutUser, updateUserInfo } from '../store/slices/authSlice';
import api from '../services/api';
import { 
  fetchMyImages, 
  uploadMyImage, 
  deleteMyImage, 
  uploadMyProfileImage 
} from '../store/slices/myProfileSlice';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { userInfo } = useAppSelector((state) => state.auth);
  const { requests, connections } = useAppSelector((state) => state.matches);
  const { 
    images, 
    uploadingImage, 
    uploadingProfileImage 
  } = useAppSelector((state) => state.myProfile);
  
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [submittingAadhaar, setSubmittingAadhaar] = useState(false);

  useEffect(() => {
    dispatch(fetchMyImages());
  }, [dispatch]);

  const handleSubmitAadhaar = async () => {
    const cleaned = aadhaarInput.trim();
    if (!/^\d{12}$/.test(cleaned)) {
      Alert.alert('Invalid Aadhaar', 'Please enter a valid 12-digit Aadhaar number.');
      return;
    }
    setSubmittingAadhaar(true);
    try {
      const res = await api.post('/profile/verify-request', { aadhaar_number: cleaned });
      if (res.data?.user) {
        dispatch(updateUserInfo(res.data.user));
      }
      setVerifyModalVisible(false);
      setAadhaarInput('');
      Alert.alert('Submitted', 'Your Aadhaar verification request has been submitted for admin review.');
    } catch (error: any) {
      Alert.alert('Error', error?.response?.data?.message || 'Failed to submit verification request.');
    } finally {
      setSubmittingAadhaar(false);
    }
  };

  const pickImage = async () => {
    if (images.length >= 5) {
      Alert.alert('Limit Reached', 'You can upload a maximum of 5 images (1 profile + 4 gallery).');
      return;
    }

    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      },
      (response) => {
        if (!response.didCancel && !response.errorCode && response.assets && response.assets.length > 0) {
          const uri = response.assets[0].uri;
          if (uri) {
            dispatch(uploadMyImage(uri));
          }
        }
      }
    );
  };

  const deleteImage = (id: number) => {
    Alert.alert('Delete Photo', 'Are you sure you want to delete this photo?', [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: () => {
          dispatch(deleteMyImage(id));
        }
      }
    ]);
  };

  const pickProfileImage = async () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      },
      (response) => {
        if (!response.didCancel && !response.errorCode && response.assets && response.assets.length > 0) {
          const uri = response.assets[0].uri;
          if (uri) {
            dispatch(uploadMyProfileImage(uri));
          }
        }
      }
    );
  };

  const handleLogout = async () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Log Out', 
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              
              await dispatch(logoutUser()).unwrap();
              
              // Navigate back to Login
              navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [{ name: 'Login' }],
                })
              );
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to log out. Please try again.');
              setIsLoggingOut(false);
            }
          }
        }
      ]
    );
  };

  const renderOption = (icon: React.ReactNode, title: string, color: string = colors.textDark, onPress?: () => void) => (
    <TouchableOpacity style={styles.optionRow} onPress={onPress}>
      <View style={styles.optionLeft}>
        <View style={styles.iconContainer}>
          {icon}
        </View>
        <Text style={[styles.optionTitle, { color }]}>{title}</Text>
      </View>
      <ChevronRight size={20} color={colors.textLight} />
    </TouchableOpacity>
  );

  const fallbackImage = { uri: 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png' };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        <View style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16, backgroundColor: colors.surface }}>
          {/* Top Row: Left Avatar (+ badge) & Right Stats */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
            <TouchableOpacity onPress={pickProfileImage} disabled={uploadingProfileImage}>
              <View style={{ position: 'relative' }}>
                <Image
                  source={userInfo?.profile_photo ? { uri: userInfo.profile_photo } : fallbackImage}
                  style={{ width: 86, height: 86, borderRadius: 43, borderWidth: 2, borderColor: colors.primary }}
                />
                <View style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  backgroundColor: colors.primary,
                  borderWidth: 2,
                  borderColor: '#FFF',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                  {uploadingProfileImage ? <ActivityIndicator size="small" color="#FFF" /> : <Plus size={14} color="#FFF" />}
                </View>
              </View>
            </TouchableOpacity>

            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                <Text style={{ fontSize: 17, fontWeight: 'bold', color: colors.textDark }} numberOfLines={1}>
                  {userInfo?.name || 'User'}
                </Text>
                {userInfo?.is_premium && (
                  <View style={{
                    marginLeft: 6,
                    backgroundColor: '#FFD700',
                    paddingHorizontal: 6,
                    paddingVertical: 2,
                    borderRadius: 6,
                  }}>
                    <Text style={{ color: '#000', fontSize: 10, fontWeight: 'bold' }}>PRO</Text>
                  </View>
                )}
                {!!userInfo?.is_verified && (
                  <BadgeCheck size={18} color="#2563EB" />
                )}
              </View>

              <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingRight: 8 }}>
                <View style={{ alignItems: 'center' }}>
                  <Text style={{ fontSize: 17, fontWeight: 'bold', color: colors.textDark }}>{images.length}</Text>
                  <Text style={{ fontSize: 12, color: colors.textLight }}>photos</Text>
                </View>
                <TouchableOpacity style={{ alignItems: 'center' }} onPress={() => navigation.navigate('Matches' as never)}>
                  <Text style={{ fontSize: 17, fontWeight: 'bold', color: colors.textDark }}>{connections.length}</Text>
                  <Text style={{ fontSize: 12, color: colors.textLight }}>matches</Text>
                </TouchableOpacity>
                <TouchableOpacity style={{ alignItems: 'center' }} onPress={() => navigation.navigate('Matches' as never)}>
                  <Text style={{ fontSize: 17, fontWeight: 'bold', color: colors.textDark }}>{requests.length}</Text>
                  <Text style={{ fontSize: 12, color: colors.textLight }}>requests</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Bio / Email */}
          <View style={{ marginTop: 12 }}>
            <Text style={{ fontSize: 13, color: colors.textLight }}>{userInfo?.email || 'No Email'}</Text>
            {!!userInfo?.bio && (
              <Text style={{ fontSize: 13, color: colors.textDark, marginTop: 4 }} numberOfLines={2}>
                {userInfo.bio}
              </Text>
            )}
          </View>

          {/* Action Buttons Row */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: '#F3F4F6',
                paddingVertical: 9,
                borderRadius: 8,
                alignItems: 'center',
              }}
              onPress={() => (navigation as any).navigate('ProfileSetup', { isEditing: true })}
            >
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textDark }}>Edit profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: userInfo?.is_verified ? '#DCFCE7' : userInfo?.verification_status === 'pending' ? '#FEF3C7' : '#EFF6FF',
                paddingVertical: 9,
                borderRadius: 8,
                alignItems: 'center',
              }}
              disabled={userInfo?.is_verified || userInfo?.verification_status === 'pending'}
              onPress={() => setVerifyModalVisible(true)}
            >
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: userInfo?.is_verified ? '#166534' : userInfo?.verification_status === 'pending' ? '#92400E' : '#1D4ED8',
              }}>
                {userInfo?.is_verified ? 'Verified' : userInfo?.verification_status === 'pending' ? 'Pending' : 'Verify Profile'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: '#F3F4F6',
                paddingVertical: 9,
                borderRadius: 8,
                alignItems: 'center',
              }}
              onPress={() => navigation.navigate('Matches' as never)}
            >
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.textDark }}>My matches</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>My Photos ({images.length}/5)</Text>
            <TouchableOpacity onPress={pickImage} disabled={uploadingImage} style={styles.addPhotoBtn}>
              {uploadingImage ? <ActivityIndicator size="small" color={colors.surface} /> : <Plus size={20} color={colors.surface} />}
            </TouchableOpacity>
          </View>
          
          {images.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.galleryContainer}>
              {images.map((img) => (
                <View key={img.id} style={styles.galleryImageWrapper}>
                  <Image source={{ uri: img.image_path }} style={styles.galleryImage} />
                  
                  <View style={styles.imageActions}>
                    <TouchableOpacity style={[styles.imageActionBtn, { backgroundColor: '#FEE2E2' }]} onPress={() => deleteImage(img.id)}>
                      <Trash2 size={16} color={colors.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.emptyGallery}>
              <Text style={{ color: colors.textLight }}>No photos uploaded yet.</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <View style={styles.card}>
            {renderOption(<Shield size={22} color={colors.primary} />, 'Blocked Accounts', colors.textDark, () => navigation.navigate('BlockedUsers' as never))}
            <View style={styles.divider} />
            {renderOption(<Shield size={22} color={colors.primary} />, 'Set / Change Password', colors.textDark, () => navigation.navigate('ChangePassword' as never))}
            <View style={styles.divider} />
            {renderOption(<Bell size={22} color={colors.primary} />, 'Notifications')}
            <View style={styles.divider} />
            {renderOption(<Shield size={22} color={colors.primary} />, 'Privacy & Security', colors.textDark, () => {
              Alert.alert(
                'Privacy & Security',
                'Your account is protected with encrypted HTTPS connections and Firebase/Sanctum authentication. You can manage blocked users or delete your account anytime.',
                [
                  { text: 'Blocked Accounts', onPress: () => navigation.navigate('BlockedUsers' as never) },
                  { text: 'OK', style: 'cancel' },
                ]
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.card}>
            {renderOption(<HelpCircle size={22} color={colors.textLight} />, 'Help Center')}
          </View>
        </View>

        <View style={styles.logoutSection}>
          <TouchableOpacity 
            style={styles.logoutButton} 
            onPress={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <ActivityIndicator color={colors.error} />
            ) : (
              <>
                <LogOut size={20} color={colors.error} style={{ marginRight: 8 }} />
                <Text style={styles.logoutText}>Log Out</Text>
              </>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.logoutButton, { marginTop: 12, borderColor: '#FCA5A5' }]}
            onPress={() => {
              Alert.alert(
                'Delete Account',
                'Are you sure you want to permanently delete your account? This action cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await api.delete('/user/delete-account');
                        await dispatch(logoutUser());
                        navigation.dispatch(CommonActions.reset({ index: 0, routes: [{ name: 'Login' }] }));
                      } catch (e) {
                        Alert.alert('Error', 'Failed to delete account. Please try again.');
                      }
                    },
                  },
                ]
              );
            }}
          >
            <Trash2 size={20} color={colors.error} style={{ marginRight: 8 }} />
            <Text style={styles.logoutText}>Delete Account</Text>
          </TouchableOpacity>
          <Text style={styles.versionText}>App Version 1.0.0</Text>
        </View>

      </ScrollView>

      <Modal
        visible={verifyModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setVerifyModalVisible(false)}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFF', borderRadius: 12, padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', color: colors.textDark, marginBottom: 8 }}>
              Verify Profile (Aadhaar)
            </Text>
            <Text style={{ fontSize: 13, color: colors.textLight, marginBottom: 14 }}>
              Enter your 12-digit Aadhaar number. Our admin team will manually verify your profile.
            </Text>
            <TextInput
              value={aadhaarInput}
              onChangeText={setAadhaarInput}
              placeholder="Enter 12-digit Aadhaar number"
              keyboardType="number-pad"
              maxLength={12}
              style={{
                borderWidth: 1,
                borderColor: '#D1D5DB',
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                fontSize: 16,
                marginBottom: 16,
                color: colors.textDark,
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={{ flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#F3F4F6', alignItems: 'center' }}
                onPress={() => setVerifyModalVisible(false)}
                disabled={submittingAadhaar}
              >
                <Text style={{ color: colors.textDark, fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{ flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: colors.primary, alignItems: 'center' }}
                onPress={handleSubmitAadhaar}
                disabled={submittingAadhaar}
              >
                {submittingAadhaar ? (
                  <ActivityIndicator color="#FFF" size="small" />
                ) : (
                  <Text style={{ color: '#FFF', fontWeight: '600' }}>Submit</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ProfileScreen;
