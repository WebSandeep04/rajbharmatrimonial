import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet } from 'react-native';

const usePulse = () => {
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
  return pulse;
};

export const GridSkeleton = () => {
  const pulse = usePulse();
  return (
    <View style={styles.gridContainer}>
      {[0, 1, 2, 3].map((i) => (
        <Animated.View key={i} style={[styles.gridCard, { opacity: pulse }]}>
          <View style={styles.gridImage} />
          <View style={[styles.line, { width: '70%', height: 14, marginTop: 10 }]} />
          <View style={[styles.line, { width: '50%', height: 12, marginTop: 6 }]} />
          <View style={[styles.line, { width: '100%', height: 32, borderRadius: 16, marginTop: 10 }]} />
        </Animated.View>
      ))}
    </View>
  );
};

export const ListSkeleton = ({ count = 5 }: { count?: number }) => {
  const pulse = usePulse();
  return (
    <View style={styles.listContainer}>
      {Array.from({ length: count }).map((_, i) => (
        <Animated.View key={i} style={[styles.listRow, { opacity: pulse }]}>
          <View style={styles.avatar} />
          <View style={{ flex: 1, gap: 8 }}>
            <View style={[styles.line, { width: '55%', height: 15 }]} />
            <View style={[styles.line, { width: '80%', height: 12 }]} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
};

export const ChatSkeleton = () => {
  const pulse = usePulse();
  return (
    <View style={styles.chatContainer}>
      {[true, false, true, false, true].map((isRight, i) => (
        <Animated.View
          key={i}
          style={[
            styles.chatBubble,
            isRight ? styles.chatRight : styles.chatLeft,
            { opacity: pulse },
          ]}
        />
      ))}
    </View>
  );
};

export const FormSkeleton = () => {
  const pulse = usePulse();
  return (
    <View style={styles.formContainer}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Animated.View key={i} style={[styles.formField, { opacity: pulse }]} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
    gap: 12,
  },
  gridCard: {
    width: '48%',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 10,
  },
  gridImage: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  line: {
    backgroundColor: '#E5E7EB',
    borderRadius: 6,
  },
  listContainer: {
    padding: 16,
    gap: 14,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#E5E7EB',
  },
  chatContainer: {
    flex: 1,
    padding: 16,
    gap: 14,
    justifyContent: 'flex-end',
  },
  chatBubble: {
    height: 44,
    borderRadius: 18,
    backgroundColor: '#E5E7EB',
  },
  chatLeft: {
    width: '65%',
    alignSelf: 'flex-start',
  },
  chatRight: {
    width: '55%',
    alignSelf: 'flex-end',
  },
  formContainer: {
    flex: 1,
    padding: 20,
    gap: 16,
  },
  formField: {
    width: '100%',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
});
