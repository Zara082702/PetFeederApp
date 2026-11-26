import React, { useState } from 'react';
import { View, Text, ScrollView, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadowSm } from '../theme';
import { Field } from '../components';
import { lastDays, dayLabel } from '../utils';

const COMMON = ['Chicken', 'Beef', 'Fish', 'Dairy', 'Egg', 'Wheat', 'Corn', 'Soy'];

export default function PetScreen({ pet, meals, onChangePet }) {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const days = lastDays(7);

  const has = (a) => pet.allergies.some((x) => x.toLowerCase() === a.toLowerCase());

  function addAllergy(raw) {
    const a = raw.trim();
    if (a && !has(a)) onChangePet({ ...pet, allergies: [...pet.allergies, a] });
    setText('');
  }

  function removeAllergy(a) {
    onChangePet({ ...pet, allergies: pet.allergies.filter((x) => x !== a) });
  }

  const suggestions = COMMON.filter((c) => !has(c));

  return (
    <ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 130 }}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Pet profile</Text>
      <Text style={styles.sub}>Allergies and what your pet ate each day.</Text>

      <View style={{ paddingHorizontal: 20, marginTop: 18 }}>
        <Field
          label="Pet name"
          value={pet.name}
          onChangeText={(v) => onChangePet({ ...pet, name: v })}
          placeholder="Buddy"
        />
      </View>

      {/* allergies */}
      <View style={[styles.card, shadowSm]}>
        <View style={styles.cardHead}>
          <Ionicons name="warning" size={18} color={colors.danger} />
          <Text style={styles.cardTitle}>Allergies - what to avoid</Text>
        </View>

        {pet.allergies.length === 0 ? (
          <Text style={styles.muted}>No allergies added yet.</Text>
        ) : (
          <View style={styles.wrap}>
            {pet.allergies.map((a) => (
              <Pressable key={a} onPress={() => removeAllergy(a)} style={styles.allergyChip}>
                <Text style={styles.allergyText}>{a}</Text>
                <Ionicons name="close" size={14} color={colors.danger} style={{ marginLeft: 6 }} />
              </Pressable>
            ))}
          </View>
        )}

        <View style={styles.addRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            onSubmitEditing={() => addAllergy(text)}
            placeholder="Add an allergy, e.g. Chicken"
            placeholderTextColor={colors.mute}
            style={styles.input}
            returnKeyType="done"
          />
          <Pressable onPress={() => addAllergy(text)} style={styles.addBtn}>
            <Text style={styles.addBtnText}>Add</Text>
          </Pressable>
        </View>

        {suggestions.length > 0 ? (
          <>
            <Text style={styles.suggestLabel}>Quick add</Text>
            <View style={styles.wrap}>
              {suggestions.map((s) => (
                <Pressable key={s} onPress={() => addAllergy(s)} style={styles.suggestChip}>
                  <Text style={styles.suggestText}>+ {s}</Text>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}

        <Text style={styles.note}>
          The app checks each food's name, brand, ingredients and notes for these words. Always check the real label too.
        </Text>
      </View>

      {/* food history */}
      <View style={[styles.card, shadowSm]}>
        <View style={styles.cardHead}>
          <Ionicons name="restaurant" size={18} color={colors.ink} />
          <Text style={styles.cardTitle}>Food of the day - last 7 days</Text>
        </View>
        {days.map((d, i) => {
          const meal = meals[d];
          return (
            <View key={d} style={[styles.histRow, i === days.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={styles.histDay}>{dayLabel(d)}</Text>
              <Text style={[styles.histFood, !meal && { color: colors.mute, fontWeight: '500' }]} numberOfLines={1}>
                {meal ? meal.name : 'Not recorded'}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, fontWeight: '900', color: colors.ink, paddingHorizontal: 22, marginTop: 6 },
  sub: { fontSize: 13, color: colors.sub, paddingHorizontal: 22, marginTop: 4 },
  card: { backgroundColor: colors.card, marginHorizontal: 20, marginTop: 6, marginBottom: 14, borderRadius: 28, padding: 20 },
  cardHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: '900', color: colors.ink, marginLeft: 8 },
  muted: { fontSize: 13, color: colors.sub, marginBottom: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  allergyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDECEC',
    borderRadius: 18,
    paddingHorizontal: 14,
    height: 36,
    marginRight: 8,
    marginBottom: 8,
  },
  allergyText: { fontSize: 13, fontWeight: '800', color: colors.danger },
  addRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  input: {
    flex: 1,
    height: 46,
    backgroundColor: colors.soft,
    borderRadius: 16,
    paddingHorizontal: 14,
    fontSize: 14,
    color: colors.ink,
  },
  addBtn: { height: 46, borderRadius: 23, backgroundColor: colors.ink, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  suggestLabel: { fontSize: 12, fontWeight: '700', color: colors.sub, marginTop: 14, marginBottom: 8 },
  suggestChip: { backgroundColor: colors.soft, borderRadius: 16, paddingHorizontal: 12, height: 32, justifyContent: 'center', marginRight: 8, marginBottom: 8 },
  suggestText: { fontSize: 12, fontWeight: '700', color: colors.ink },
  note: { fontSize: 11, color: colors.mute, marginTop: 10, lineHeight: 16 },
  histRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  histDay: { fontSize: 13, color: colors.sub, fontWeight: '600', width: 90 },
  histFood: { flex: 1, textAlign: 'right', fontSize: 13, fontWeight: '800', color: colors.ink },
});
