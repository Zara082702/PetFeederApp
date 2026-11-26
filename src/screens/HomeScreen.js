import React, { useMemo, useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadowSm, CATEGORIES, categoryOf } from '../theme';
import { RoundButton, Chip, ItemTile, Logo } from '../components';
import { stockInfo, badgeFor, formatShort, money, allergenMatches } from '../utils';
import FoodPicker from '../FoodPicker';

const urgency = (a, b) => {
  const x = a.info.daysLeft === null ? 99999 : a.info.daysLeft;
  const y = b.info.daysLeft === null ? 99999 : b.info.daysLeft;
  return x - y;
};

export default function HomeScreen({ items, onOpen, onAdd, allergies = [], todayFood, onSetToday }) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [onlyAlerts, setOnlyAlerts] = useState(false);
  const [picking, setPicking] = useState(false);
  const todayItem = todayFood ? items.find((i) => i.id === todayFood.itemId) : null;
  const todayBad = todayItem ? allergenMatches(todayItem, allergies) : [];

  const enriched = useMemo(() => items.map((it) => ({ it, info: stockInfo(it) })), [items]);
  const alerts = enriched.filter((e) => e.info.status !== 'ok');
  const next = enriched
    .filter((e) => e.info.daysLeft !== null)
    .sort((a, b) => a.info.daysLeft - b.info.daysLeft)[0];

  const q = query.trim().toLowerCase();
  const shown = enriched
    .filter(({ it, info }) => {
      if (cat !== 'all' && it.category !== cat) return false;
      if (onlyAlerts && info.status === 'ok') return false;
      if (q && !`${it.name} ${it.brand || ''}`.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort(urgency);

  
  let bannerTitle = 'All stocked up';
  if (alerts.length > 0) bannerTitle = `${alerts.length} item${alerts.length > 1 ? 's' : ''} need attention`;
  let bannerSub = 'Add your first food item to start tracking.';
  if (next) {
    bannerSub =
      next.info.daysLeft <= 0
        ? `${next.it.name} has run out.`
        : `${next.it.name} runs out in ${next.info.daysLeft} day${next.info.daysLeft > 1 ? 's' : ''}.`;
  }

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 130 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      {/* header */}
      <View style={styles.header}>
        <View style={{ width: 46 }} />
        <Logo size={26} />
        <RoundButton
          icon={onlyAlerts ? 'notifications' : 'notifications-outline'}
          dark={onlyAlerts}
          dot={alerts.length > 0}
          onPress={() => setOnlyAlerts((v) => !v)}
        />
      </View>

      {/* search */}
      <View style={[styles.search, shadowSm]}>
        <Ionicons name="search" size={18} color={colors.mute} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search food or brand"
          placeholderTextColor={colors.mute}
          style={styles.searchInput}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={colors.mute} />
          </Pressable>
        ) : null}
      </View>

      {/* category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginTop: 16 }}
        contentContainerStyle={{ paddingHorizontal: 20 }}
      >
        <Chip label="All" icon="grid-outline" active={cat === 'all'} onPress={() => setCat('all')} />
        {CATEGORIES.map((c) => (
          <Chip key={c.key} label={c.label} icon={c.icon} active={cat === c.key} onPress={() => setCat(c.key)} />
        ))}
      </ScrollView>

      {/* dark banner */}
      <View style={styles.banner}>
        <View style={styles.bubbleA} />
        <View style={styles.bubbleB} />
        <View style={styles.bannerTop}>
          <View style={styles.bannerIcon}>
            <Ionicons name="paw" size={18} color="#fff" />
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>Stock watch</Text>
          </View>
        </View>
        <View>
          <Text style={styles.bannerTitle}>{bannerTitle}</Text>
          <Text style={styles.bannerSub}>{bannerSub}</Text>
          <Pressable onPress={onAdd} style={styles.bannerBtn}>
            <Text style={styles.bannerBtnText}>Restock</Text>
          </Pressable>
        </View>
      </View>

      {/* food of the day */}
      <View style={[styles.todayCard, shadowSm]}>
        <View style={styles.todayIcon}>
          <Ionicons name="restaurant" size={20} color="#fff" />
        </View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.todayLabel}>Food of the day</Text>
          <Text style={styles.todayName} numberOfLines={1}>
            {todayFood ? todayFood.name : 'Not chosen yet'}
          </Text>
          {todayBad.length > 0 ? (
            <View style={styles.warnRow}>
              <Ionicons name="warning" size={12} color={colors.danger} />
              <Text style={styles.warnText}>Allergy: contains {todayBad.join(', ')}</Text>
            </View>
          ) : null}
        </View>
        <Pressable onPress={() => setPicking(true)} style={styles.todayBtn}>
          <Text style={styles.todayBtnText}>{todayFood ? 'Change' : 'Choose'}</Text>
        </Pressable>
      </View>
      <FoodPicker
        visible={picking}
        items={items}
        allergies={allergies}
        selectedId={todayFood ? todayFood.itemId : null}
        onClose={() => setPicking(false)}
        onPick={(it) => {
          setPicking(false);
          onSetToday(it);
        }}
      />

      {/* list */}
      <View style={styles.sectionRow}>
        <Text style={styles.section}>{onlyAlerts ? 'Needs attention' : 'Your inventory'}</Text>
        <Text style={styles.count}>
          {shown.length} item{shown.length === 1 ? '' : 's'}
        </Text>
      </View>

      {shown.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="paw-outline" size={34} color={colors.mute} />
          <Text style={styles.emptyTitle}>{items.length === 0 ? 'No food added yet' : 'Nothing matches'}</Text>
          <Text style={styles.emptySub}>
            {items.length === 0 ? 'Tap the + button to add your first item.' : 'Try another search or category.'}
          </Text>
        </View>
      ) : (
        shown.map(({ it, info }) => {
          const b = badgeFor(info);
          const bad = allergenMatches(it, allergies);
          return (
            <Pressable
              key={it.id}
              onPress={() => onOpen(it.id)}
              style={({ pressed }) => [styles.card, shadowSm, { opacity: pressed ? 0.9 : 1 }]}
            >
              <ItemTile item={it} />
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={styles.name} numberOfLines={1}>
                  {it.name}
                </Text>
                <Text style={styles.by} numberOfLines={1}>
                  {it.brand ? `by ${it.brand}` : categoryOf(it.category).label}
                </Text>
                <View style={styles.badgeRow}>
                  <View style={[styles.badgeDot, { backgroundColor: b.color }]} />
                  <Text style={styles.badgeText}>{b.text}</Text>
                  <Text style={styles.by}> · Bought {formatShort(it.boughtOn)}</Text>
                </View>
                {bad.length > 0 ? (
                  <View style={styles.warnRow}>
                    <Ionicons name="warning" size={12} color={colors.danger} />
                    <Text style={styles.warnText} numberOfLines={1}>
                      Contains {bad.join(', ')}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.price}>{money(it.price)}</Text>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 18,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    height: 50,
    borderRadius: 18,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 14, color: colors.ink, height: 50 },
  banner: {
    marginHorizontal: 20,
    marginTop: 18,
    height: 200,
    borderRadius: 28,
    backgroundColor: '#1B1B1F',
    padding: 18,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  bubbleA: {
    position: 'absolute',
    right: -40,
    top: -50,
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  bubbleB: {
    position: 'absolute',
    right: 40,
    bottom: -70,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  bannerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  bannerIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: { backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 5 },
  tagText: { fontSize: 11, fontWeight: '800', color: colors.ink },
  bannerTitle: { color: '#fff', fontSize: 24, fontWeight: '900' },
  bannerSub: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 4 },
  bannerBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginTop: 12,
  },
  bannerBtnText: { fontSize: 13, fontWeight: '800', color: colors.ink },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 22,
    marginTop: 24,
    marginBottom: 12,
  },
  section: { fontSize: 16, fontWeight: '900', color: colors.ink },
  count: { fontSize: 12, color: colors.sub, fontWeight: '600' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 12,
    borderRadius: 22,
  },
  name: { fontSize: 16, fontWeight: '800', color: colors.ink },
  by: { fontSize: 12, color: colors.sub, marginTop: 2 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  badgeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  badgeText: { fontSize: 12, fontWeight: '800', color: colors.ink },
  price: { fontSize: 15, fontWeight: '900', color: colors.ink, alignSelf: 'flex-end', marginLeft: 8 },
  todayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    marginHorizontal: 20,
    marginTop: 14,
    padding: 14,
    borderRadius: 22,
  },
  todayIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  todayLabel: { fontSize: 12, color: colors.sub, fontWeight: '700' },
  todayName: { fontSize: 16, fontWeight: '900', color: colors.ink, marginTop: 2 },
  todayBtn: { backgroundColor: colors.ink, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 9, marginLeft: 8 },
  todayBtnText: { color: '#fff', fontSize: 12, fontWeight: '800' },
  warnRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  warnText: { fontSize: 12, fontWeight: '700', color: colors.danger, marginLeft: 4, flexShrink: 1 },
  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 40 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: colors.ink, marginTop: 10 },
  emptySub: { fontSize: 13, color: colors.sub, marginTop: 4, textAlign: 'center' },
});
