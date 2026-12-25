import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  StatusBar,
  Animated,
  PanResponder,
  Dimensions,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { ChevronLeft, ChevronRight, Heart, CheckCircle2, MapPin, Briefcase, RefreshCw } from 'lucide-react-native';
import TopAppBar from '../components/home/TopAppBar';
import api from '../services/api';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.25;
const CARD_WIDTH = width - 24;
const CARD_HEIGHT = height * 0.68;

const SkeletonCard = () => {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 750, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 750, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={{ flex: 1, width: '100%', alignItems: 'center' }}>
      <Animated.View style={[localStyles.skeletonCard, { opacity: pulse }]}>
        <View style={localStyles.skeletonFooter}>
          <View style={[localStyles.skeletonLine, { width: '60%', height: 22 }]} />
          <View style={[localStyles.skeletonLine, { width: '42%', height: 14, marginTop: 10 }]} />
          <View style={[localStyles.skeletonLine, { width: '35%', height: 14, marginTop: 8 }]} />
        </View>
      </Animated.View>
    </View>
  );
};

const HomeScreen = () => {
  const navigation = useNavigation<any>();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [sentConnections, setSentConnections] = useState<Record<number, number>>({});

  const position = useRef(new Animated.ValueXY()).current;
  const isAnimating = useRef(false);
  const currentIndexRef = useRef(currentIndex);
  const profilesLengthRef = useRef(profiles.length);
  const profilesRef = useRef(profiles);

  currentIndexRef.current = currentIndex;
  profilesLengthRef.current = profiles.length;
  profilesRef.current = profiles;

  const fetchMatches = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const response = await api.get('/matches');
      const list = Array.isArray(response.data) ? response.data : [];
      setProfiles(list);
      setCurrentIndex((prev) => (prev >= list.length ? 0 : prev));
    } catch (err) {
      console.error('Failed to fetch matches', err);
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMatches(true);
  }, [fetchMatches]);

  useFocusEffect(
    useCallback(() => {
      fetchMatches(false);
      api.get('/connections/pending')
        .then((res) => {
          const sent = res.data?.sent || [];
          const map: Record<number, number> = {};
          sent.forEach((item: any) => {
            const receiverId = item.receiver_id || item.receiver?.id;
            if (receiverId && item.id) {
              map[receiverId] = item.id;
            }
          });
          setSentConnections(map);
        })
        .catch(() => {});
    }, [])
  );

  useEffect(() => {
    position.setValue({ x: 0, y: 0 });
    isAnimating.current = false;
  }, [currentIndex, position]);

  const animateSwipe = useCallback(
    (direction: 'left' | 'right') => {
      if (isAnimating.current) return;
      const idx = currentIndexRef.current;
      const total = profilesLengthRef.current;

      // Left swipe -> next profile; Right swipe -> previous profile
      if ((direction === 'left' && idx >= total - 1) || (direction === 'right' && idx <= 0)) {
        Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
        return;
      }

      isAnimating.current = true;
      const toX = direction === 'left' ? -width * 1.2 : width * 1.2;
      Animated.timing(position, {
        toValue: { x: toX, y: 0 },
        duration: 220,
        useNativeDriver: true,
      }).start(() => {
        position.setValue({ x: 0, y: 0 });
        setCurrentIndex((prev) => (direction === 'left' ? prev + 1 : prev - 1));
        isAnimating.current = false;
      });
    },
    [position]
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 10 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy * 0.2 });
      },
      onPanResponderRelease: (_, gesture) => {
        if (Math.abs(gesture.dx) < 10 && Math.abs(gesture.dy) < 10) {
          const profile = profilesRef.current[currentIndexRef.current];
          if (profile?.id) {
            navigation.navigate('UserProfile', { userId: profile.id });
          }
          return;
        }
        if (gesture.dx < -SWIPE_THRESHOLD) {
          animateSwipe('left');
        } else if (gesture.dx > SWIPE_THRESHOLD) {
          animateSwipe('right');
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            friction: 5,
            useNativeDriver: true,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(position, {
          toValue: { x: 0, y: 0 },
          friction: 5,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  const handleLike = async (userId: number) => {
    const existingConnectionId = sentConnections[userId];
    if (existingConnectionId) {
      try {
        await api.delete(`/connections/${existingConnectionId}/cancel`);
        setSentConnections((prev) => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });
      } catch (err) {
        console.error('Failed to cancel connection request', err);
      }
      return;
    }

    try {
      const res = await api.post('/connections/send', { receiver_id: userId });
      const newId = res.data?.connection?.id;
      if (newId) {
        setSentConnections((prev) => ({ ...prev, [userId]: newId }));
      }
    } catch (err) {
      console.error('Failed to send connection request', err);
    }
  };

  const rotate = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ['-8deg', '0deg', '8deg'],
    extrapolate: 'clamp',
  });

  const currentProfile = profiles[currentIndex];
  const nextProfile = profiles[currentIndex + 1];

  return (
    <SafeAreaView style={localStyles.container}>
      <StatusBar hidden={true} />
      <TopAppBar />

      <View style={localStyles.centerArea}>
        {loading ? (
          <SkeletonCard />
        ) : !currentProfile ? (
          <View style={localStyles.emptyContainer}>
            <Text style={localStyles.emptyTitle}>No Profiles Available</Text>
            <Text style={localStyles.emptySubtitle}>Check back later for new matches.</Text>
            <TouchableOpacity style={localStyles.refreshBtn} onPress={() => fetchMatches(true)}>
              <RefreshCw size={18} color="#FFF" />
              <Text style={localStyles.refreshBtnText}>Refresh</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={localStyles.deckContainer}>
              {nextProfile && (
                <View style={[localStyles.card, localStyles.nextCard]}>
                  <Image
                    source={{
                      uri:
                        nextProfile.image ||
                        nextProfile.profile_photo ||
                        nextProfile.avatar ||
                        'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png',
                    }}
                    style={localStyles.cardImage}
                    resizeMode="cover"
                  />
                </View>
              )}

              <Animated.View
                key={currentProfile.id}
                {...panResponder.panHandlers}
                style={[
                  localStyles.card,
                  {
                    transform: [
                      { translateX: position.x },
                      { translateY: position.y },
                      { rotate },
                    ],
                  },
                ]}
              >
              <View style={localStyles.cardTouchable}>
                <Image
                  source={{
                    uri:
                      currentProfile.image ||
                      currentProfile.profile_photo ||
                      currentProfile.avatar ||
                      'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png',
                  }}
                  style={localStyles.cardImage}
                  resizeMode="cover"
                />

                <TouchableOpacity
                  style={localStyles.topRightHeart}
                  activeOpacity={0.85}
                  hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
                  onPress={() => handleLike(currentProfile.id)}
                >
                  <Heart
                    size={26}
                    color={sentConnections[currentProfile.id] ? '#E91E63' : '#FFFFFF'}
                    fill={sentConnections[currentProfile.id] ? '#E91E63' : 'rgba(0,0,0,0.35)'}
                  />
                </TouchableOpacity>

                <LinearGradient
                  colors={['transparent', 'rgba(0,0,0,0.85)']}
                  style={localStyles.gradientOverlay}
                >
                  <View style={localStyles.nameRow}>
                    <Text style={localStyles.nameText} numberOfLines={1}>
                      {currentProfile.name}
                      {currentProfile.age ? `, ${currentProfile.age}` : ''}
                    </Text>
                    {(currentProfile.verified || currentProfile.verification) && (
                      <CheckCircle2 size={20} color="#4ADE80" style={{ marginLeft: 6 }} />
                    )}
                  </View>

                  {!!currentProfile.profession && (
                    <View style={localStyles.infoRow}>
                      <Briefcase size={14} color="#E5E7EB" />
                      <Text style={localStyles.infoText} numberOfLines={1}>
                        {currentProfile.profession}
                      </Text>
                    </View>
                  )}

                  {!!(currentProfile.city || currentProfile.state) && (
                    <View style={localStyles.infoRow}>
                      <MapPin size={14} color="#E5E7EB" />
                      <Text style={localStyles.infoText} numberOfLines={1}>
                        {[currentProfile.city, currentProfile.state].filter(Boolean).join(', ')}
                      </Text>
                    </View>
                  )}

                  <Text style={localStyles.counterText}>
                    {currentIndex + 1} / {profiles.length} • Swipe right (prev) / left (next)
                  </Text>
                </LinearGradient>
              </View>
            </Animated.View>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const localStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerArea: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 12,
  },
  deckContainer: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 22,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  nextCard: {
    transform: [{ scale: 0.96 }, { translateY: 10 }],
    opacity: 0.85,
  },
  cardTouchable: {
    flex: 1,
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 18,
    paddingVertical: 20,
    paddingTop: 60,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  nameText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    gap: 6,
  },
  infoText: {
    fontSize: 14,
    color: '#E5E7EB',
  },
  counterText: {
    marginTop: 10,
    fontSize: 12,
    color: '#D1D5DB',
  },
  topRightHeart: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textDark,
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textLight,
    marginBottom: 18,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
    gap: 8,
  },
  refreshBtnText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  skeletonCard: {
    flex: 1,
    width: '100%',
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
    justifyContent: 'flex-end',
    padding: 20,
  },
  skeletonFooter: {
    width: '100%',
  },
  skeletonLine: {
    backgroundColor: '#D1D5DB',
    borderRadius: 8,
  },
});

export default HomeScreen;
