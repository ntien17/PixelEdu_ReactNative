import React, { useEffect, useState } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';

interface ShakeViewProps {
  /** Tăng giá trị này mỗi lần cần kích hoạt hiệu ứng lắc */
  shakeTrigger: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export default function ShakeView({
  shakeTrigger,
  children,
  style,
}: ShakeViewProps) {
  const [translateX] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (shakeTrigger <= 0) return;

    translateX.setValue(0);
    Animated.sequence([
      Animated.timing(translateX, {
        toValue: -10,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 10,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: -8,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 8,
        duration: 55,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: -4,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: 0,
        duration: 45,
        useNativeDriver: true,
      }),
    ]).start();
  }, [shakeTrigger, translateX]);

  return (
    <Animated.View style={[style, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  );
}
