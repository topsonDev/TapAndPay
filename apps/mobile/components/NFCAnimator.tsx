import { View, StyleSheet, Animated, useEffect, useRef } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Using require here avoids the TypeScript error for Animated.useRef in older RN
export function NFCAnimator({ active }: { active: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (active) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.2, duration: 700, useNativeDriver: true }),
          Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver: true }),
        ])
      ).start();
    } else {
      scale.stopAnimation();
      scale.setValue(1);
    }
  }, [active, scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.ring, { transform: [{ scale }], opacity: active ? 0.3 : 0 }]} />
      <View style={styles.icon}>
        <Ionicons name="wifi-outline" size={64} color={active ? '#6C63FF' : '#333356'} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', width: 160, height: 160 },
  ring: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#6C63FF',
  },
  icon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1A1A3E',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
