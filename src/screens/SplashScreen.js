import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';
import { Logo } from '../components';

export default function SplashScreen({ ready, onDone }) {
  const insets = useSafeAreaInsets();
  const [p, setP] = useState(0);

  // fake loading bar: 0 -> 100% in about 2 seconds
  useEffect(() => {
    const t = setInterval(() => setP((v) => Math.min(100, v + 2)), 40);
    return () => clearInterval(t);
  }, []);

  // leave once the bar is full AND the saved data has loaded
  useEffect(() => {
    if (p >= 100 && ready) {
      const t = setTimeout(onDone, 250);
      return () => clearTimeout(t);
    }
  }, [p, ready]);

  return (
    <View style={[styles.wrap, { paddingTop: insets.top, paddingBottom: insets.bottom + 28 }]}>
      <View style={styles.center}>
        <Logo size={40} />
      </View>

      <View style={styles.bottom}>
        <View style={styles.row}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <ActivityIndicator size="small" color={colors.sub} />
            <Text style={styles.loading}>Loading</Text>
          </View>
          <Text style={styles.pct}>{p}%</Text>
        </View>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${p}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  bottom: { width: '100%' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  loading: { marginLeft: 8, color: colors.sub, fontSize: 13, fontWeight: '600' },
  pct: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  track: { height: 12, borderRadius: 6, backgroundColor: colors.line, overflow: 'hidden' },
  fill: { height: 12, borderRadius: 6, backgroundColor: colors.ink },
});
