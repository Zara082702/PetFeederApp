import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, CATEGORIES } from '../theme';
import { RoundButton, Chip, PillButton, Field } from '../components';
import { parseDate, todayStr, num } from '../utils';

export default function FormScreen({ item, onSave, onCancel }) {
  const insets = useSafeAreaInsets();
  const editing = !!item;

  const [f, setF] = useState({
    name: item?.name || '',
    brand: item?.brand || '',
    category: item?.category || 'dry',
    price: item ? String(item.price ?? '') : '',
    weightKg: item && item.weightKg ? String(item.weightKg) : '',
    dailyUseG: item && item.dailyUseG ? String(item.dailyUseG) : '',
    boughtOn: item?.boughtOn || todayStr(),
    expiresOn: item?.expiresOn || '',
    ingredients: item?.ingredients || '',
    notes: item?.notes || '',
  });
  const [error, setError] = useState('');
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  function submit() {
    if (!f.name.trim()) return setError('Please enter the food name.');
    if (f.price.trim() === '' || isNaN(num(f.price)) || num(f.price) < 0)
      return setError('Please enter the price as a number, for example 1850.');
    if (f.weightKg.trim() !== '' && !(num(f.weightKg) > 0))
      return setError('Pack size must be a number above 0, for example 10.');
    if (f.dailyUseG.trim() !== '' && !(num(f.dailyUseG) > 0))
      return setError('Daily use must be a number above 0, for example 250.');
    if (!parseDate(f.boughtOn)) return setError('Bought date must look like 2026-11-19.');
    if (f.expiresOn.trim() !== '' && !parseDate(f.expiresOn))
      return setError('Expiry date must look like 2026-12-31, or leave it empty.');

    onSave({
      id: item?.id,
      name: f.name.trim(),
      brand: f.brand.trim(),
      category: f.category,
      price: num(f.price),
      weightKg: f.weightKg.trim() === '' ? null : num(f.weightKg),
      dailyUseG: f.dailyUseG.trim() === '' ? null : num(f.dailyUseG),
      boughtOn: f.boughtOn,
      expiresOn: f.expiresOn.trim(),
      ingredients: f.ingredients.trim(),
      notes: f.notes.trim(),
    });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.top}>
          <RoundButton icon="close" onPress={onCancel} />
          <Text style={styles.title}>{editing ? 'Edit item' : 'Add food item'}</Text>
          <View style={{ width: 46 }} />
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <Field label="Food name" value={f.name} onChangeText={(v) => set('name', v)} placeholder="Adult Dry Food" />
          <Field label="Brand (optional)" value={f.brand} onChangeText={(v) => set('brand', v)} placeholder="Pedigree" />
          <Field
            label="Main ingredients (used for the allergy check)"
            value={f.ingredients}
            onChangeText={(v) => set('ingredients', v)}
            placeholder="Beef, rice, corn"
          />

          <Text style={styles.label}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 14, marginHorizontal: -20 }}
            contentContainerStyle={{ paddingHorizontal: 20 }}
          >
            {CATEGORIES.map((c) => (
              <Chip key={c.key} label={c.label} icon={c.icon} active={f.category === c.key} onPress={() => set('category', c.key)} />
            ))}
          </ScrollView>

          <View style={{ flexDirection: 'row' }}>
            <Field
              label="Price"
              style={{ flex: 1, marginRight: 10 }}
              value={f.price}
              onChangeText={(v) => set('price', v)}
              placeholder="1850"
              keyboardType="decimal-pad"
            />
            <Field
              label="Pack size (kg)"
              style={{ flex: 1 }}
              value={f.weightKg}
              onChangeText={(v) => set('weightKg', v)}
              placeholder="10"
              keyboardType="decimal-pad"
            />
          </View>

          <Field
            label="How much your pet eats per day (grams)"
            value={f.dailyUseG}
            onChangeText={(v) => set('dailyUseG', v)}
            placeholder="250"
            keyboardType="decimal-pad"
          />

          <Field
            label="Bought on (YYYY-MM-DD)"
            value={f.boughtOn}
            onChangeText={(v) => set('boughtOn', v)}
            placeholder="2026-11-19"
            autoCapitalize="none"
          />
          <Pressable onPress={() => set('boughtOn', todayStr())} style={{ marginTop: -8, marginBottom: 14, marginLeft: 4 }}>
            <Text style={styles.link}>Use today's date</Text>
          </Pressable>

          <Field
            label="Expiry date (optional, YYYY-MM-DD)"
            value={f.expiresOn}
            onChangeText={(v) => set('expiresOn', v)}
            placeholder="2027-06-30"
            autoCapitalize="none"
          />

          <Field
            label="Notes (optional)"
            value={f.notes}
            onChangeText={(v) => set('notes', v)}
            placeholder="Flavor, where you bought it, storage..."
            multiline
            style={{ marginBottom: 6 }}
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <PillButton label={editing ? 'Save changes' : 'Add to inventory'} dark onPress={submit} style={{ marginTop: 14 }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  title: { fontSize: 18, fontWeight: '900', color: colors.ink },
  label: { fontSize: 13, fontWeight: '700', color: colors.ink, marginBottom: 8, marginLeft: 4 },
  link: { fontSize: 12, fontWeight: '700', color: colors.sub, textDecorationLine: 'underline' },
  error: { color: colors.danger, fontSize: 13, fontWeight: '700', marginTop: 8, marginLeft: 4 },
});
