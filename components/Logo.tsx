import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle, Path, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

interface LogoProps {
  size?: number;
  showText?: boolean;
  textColor?: string;
}

export function Logo({ size = 40, showText = true, textColor = '#FFFFFF' }: LogoProps) {
  return (
    <View style={styles.row}>
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Defs>
          <SvgGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#7C5CBF" />
            <Stop offset="1" stopColor="#1DAB87" />
          </SvgGradient>
        </Defs>
        <Circle cx="20" cy="20" r="20" fill="url(#lg)" />
        <Path
          d="M12 20 Q16 12 20 20 Q24 28 28 20"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <Circle cx="12" cy="20" r="2.5" fill="#FFFFFF" />
        <Circle cx="28" cy="20" r="2.5" fill="#FFFFFF" />
      </Svg>
      {showText && (
        <View style={styles.textWrap}>
          <Text style={[styles.logoText, { color: textColor, fontSize: size * 0.55 }]}>
            Life<Text style={[styles.logoAccent, { fontSize: size * 0.55 }]}>Flow</Text>
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  textWrap: { justifyContent: 'center' },
  logoText: { fontFamily: 'Poppins_700Bold', letterSpacing: -0.5 },
  logoAccent: { fontFamily: 'Poppins_700Bold', color: '#1DAB87' },
});
