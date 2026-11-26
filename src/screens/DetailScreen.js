import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadow, shadowSm, categoryOf } from '../theme';
import { RoundButton, PillButton, ConfirmModal } from '../components';
import { stockInfo, badgeFor, formatDate, formatShort, money, allergenMatches } from '../utils';

function Row({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

export default function DetailScreen({ item, onBack, onEdit, onDelete, allergies = [], isToday, onSetToday }) {
  const insets = useSafeAreaInsets();
  const [confirm, setConfirm] = useState(false);

  const info = stockInfo(item);
  const cat = categoryOf(item.category);
  const b = badgeFor(info);
  const bad = allergenMatches(item, allergies);

  const daysLeftText =
    info.daysLeft === null ? '—' : info.daysLeft <= 0 ? 'Empty' : `${info.daysLeft} day${info.daysLeft > 1 ? 's' : ''}`;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 30 }}
        showsVerticalScrollIndicator={false}
      >
        {/* top buttons */}
        <View style={styles.top}>
          <RoundButton icon="chevron-back" onPress={onBack} />
          <RoundButton icon="trash-outline" onPress={() => setConfirm(true)} />
        </View>

        {/* "photo" */}
        <View style={styles.heroWrap}>
          <View style={[styles.hero, shadow]}>
            <Ionicons name={cat.icon} size={76} color={colors.ink} />
            <View style={styles.sticker}>
              <Ionicons name="paw" size={16} color="#fff" />
            </View>
          </View>
        </View>

        <Text style={styles.title}>{item.name}</Text>
        <Text style={styles.subtitle}>
          {item.brand ? `by ${item.brand} · ` : ''}
          {cat.label}
        </Text>
        <View style={styles.badge}>
          <View style={[styles.badgeDot, { backgroundColor: b.color }]} />
          <Text style={styles.badgeText}>{b.text}</Text>
        </View>

        {bad.length > 0 ? (
          <View style={styles.alert}>
            <Ionicons name="warning" size={18} color={colors.danger} />
            <Text style={styles.alertText}>Allergy alert: contains {bad.join(', ')}</Text>
          </View>
        ) : null}

        {/* stats row */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Price</Text>
            <Text style={styles.statValue}>{money(item.price)}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Bought</Text>
            <Text style={styles.statValue}>{formatShort(item.boughtOn)}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Runs out</Text>
            <Text style={styles.statValue}>{info.runsOut ? formatShort(info.runsOut) : '—'}</Text>
          </View>
        </View>

        {/* details card */}
        <View style={[styles.card, shadowSm]}>
          <Text style={styles.cardTitle}>About this food</Text>
          <Row label="Ingredients" value={item.ingredients ? item.ingredients : '—'} />
          <Row label="Bought on" value={formatDate(item.boughtOn)} />
          <Row label="Pack size" value={item.weightKg ? `${item.weightKg} kg` : '—'} />
          <Row label="Daily use" value={item.dailyUseG ? `${item.dailyUseG} g per day` : '—'} />
          <Row label="Lasts about" value={info.totalDays ? `${info.totalDays} days` : '—'} />
          <Row label="Days left" value={daysLeftText} />
          <Row
            label="Cost per day"
            value={info.totalDays ? money(Number(item.price) / info.totalDays) : '—'}
          />
          <Row
            label="Expires"
            value={item.expiresOn ? formatDate(item.expiresOn) : '—'}
          />
          {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}

          <PillButton
            label={isToday ? "Today's food  ✓" : "Use as today's food"}
            dark
            onPress={onSetToday}
            style={{ marginTop: 18 }}
          />
          <View style={{ flexDirection: 'row', marginTop: 10 }}>
            <PillButton label="Delete" onPress={() => setConfirm(true)} style={{ flex: 1, marginRight: 10 }} />
            <PillButton label="Edit item" dark onPress={onEdit} style={{ flex: 1 }} />
          </View>
        </View>
      </ScrollView>

      <ConfirmModal
        visible={confirm}
        title="Delete this item?"
        message={`${item.name} will be removed from your inventory. This can't be undone.`}
        confirmText="Delete"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          onDelete();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20 },
  heroWrap: { alignItems: 'center', marginTop: 6 },
  hero: {
    width: 170,
    height: 170,
    borderRadius: 52,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sticker: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  title: { fontSize: 32, fontWeight: '900', color: colors.ink, textAlign: 'center', marginTop: 18, paddingHorizontal: 24 },
  subtitle: { fontSize: 13, color: colors.sub, textAlign: 'center', marginTop: 4 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 12,
  },
  badgeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  badgeText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  alert: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#FDECEC',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: 12,
    marginHorizontal: 20,
  },
  alertText: { fontSize: 13, fontWeight: '800', color: colors.danger, marginLeft: 8, flexShrink: 1 },
  stats: { flexDirection: 'row', paddingHorizontal: 20, marginTop: 22, marginBottom: 18 },
  stat: { flex: 1, alignItems: 'center' },
  statLabel: { fontSize: 14, fontWeight: '800', color: colors.ink },
  statValue: { fontSize: 12, color: colors.sub, marginTop: 3 },
  card: { backgroundColor: colors.card, marginHorizontal: 20, borderRadius: 28, padding: 20 },
  cardTitle: { fontSize: 17, fontWeight: '900', color: colors.ink, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLabel: { fontSize: 13, color: colors.sub },
  rowValue: { fontSize: 13, fontWeight: '700', color: colors.ink, maxWidth: '60%', textAlign: 'right' },
  notes: { fontSize: 13, color: colors.sub, lineHeight: 19, marginTop: 14 },
});
