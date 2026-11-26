import React, { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadowSm, CATEGORIES } from '../theme';
import { stockInfo, money, MONTHS } from '../utils';

function Bar({ label, value, max }) {
  const pct = max > 0 ? Math.max(2, (value / max) * 100) : 2;
  return (
    <View style={styles.barRow}>
      <Text style={styles.barLabel}>{label}</Text>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${value > 0 ? pct : 2}%` }]} />
      </View>
      <Text style={styles.barValue}>{money(value)}</Text>
    </View>
  );
}

function Stat({ label, value }) {
  return (
    <View style={[styles.stat, shadowSm]}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
    </View>
  );
}

export default function InsightsScreen({ items }) {
  const insets = useSafeAreaInsets();

  const data = useMemo(() => {
    const now = new Date();
    const keyOf = (y, m) => `${y}-${String(m + 1).padStart(2, '0')}`;

    
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: keyOf(d.getFullYear(), d.getMonth()), label: MONTHS[d.getMonth()], total: 0 });
    }

    let all = 0;
    const cats = CATEGORIES.map((c) => ({ key: c.key, label: c.label, total: 0 }));
    items.forEach((it) => {
      const price = Number(it.price) || 0;
      all += price;
      const m = months.find((x) => x.key === (it.boughtOn || '').slice(0, 7));
      if (m) m.total += price;
      const c = cats.find((x) => x.key === it.category) || cats[cats.length - 1];
      c.total += price;
    });

    const thisMonth = months[months.length - 1].total;
    const attention = items.filter((it) => stockInfo(it).status !== 'ok').length;
    return {
      months,
      cats: cats.filter((c) => c.total > 0),
      all,
      thisMonth,
      attention,
      maxMonth: Math.max(...months.map((m) => m.total)),
      maxCat: Math.max(0, ...cats.map((c) => c.total)),
    };
  }, [items]);

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 130 }}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Insights</Text>
      <Text style={styles.sub}>What you spend on pet food, all saved on this device.</Text>

      <View style={styles.grid}>
        <Stat label="Spent this month" value={money(data.thisMonth)} />
        <Stat label="Spent in total" value={money(data.all)} />
        <Stat label="Items tracked" value={String(items.length)} />
        <Stat label="Need attention" value={String(data.attention)} />
      </View>

      <View style={[styles.card, shadowSm]}>
        <Text style={styles.cardTitle}>Last 6 months</Text>
        {data.months.map((m) => (
          <Bar key={m.key} label={m.label} value={m.total} max={data.maxMonth} />
        ))}
      </View>

      <View style={[styles.card, shadowSm]}>
        <Text style={styles.cardTitle}>By category</Text>
        {data.cats.length === 0 ? (
          <Text style={styles.empty}>Add items to see your spending here.</Text>
        ) : (
          data.cats.map((c) => <Bar key={c.key} label={c.label} value={c.total} max={data.maxCat} />)
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', color: colors.ink, paddingHorizontal: 22, marginTop: 6 },
  sub: { fontSize: 13, color: colors.sub, paddingHorizontal: 22, marginTop: 4, marginBottom: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14 },
  stat: {
    width: '46%',
    flexGrow: 1,
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 16,
    margin: 6,
  },
  statLabel: { fontSize: 12, color: colors.sub, fontWeight: '600' },
  statValue: { fontSize: 22, fontWeight: '900', color: colors.ink, marginTop: 6 },
  card: { backgroundColor: colors.card, marginHorizontal: 20, marginTop: 14, borderRadius: 28, padding: 20 },
  cardTitle: { fontSize: 16, fontWeight: '900', color: colors.ink, marginBottom: 10 },
  barRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6 },
  barLabel: { width: 84, fontSize: 12, color: colors.sub, fontWeight: '600' },
  barTrack: { flex: 1, height: 10, borderRadius: 5, backgroundColor: colors.soft, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5, backgroundColor: colors.ink },
  barValue: { width: 88, textAlign: 'right', fontSize: 12, fontWeight: '800', color: colors.ink },
  empty: { fontSize: 13, color: colors.sub },
});
