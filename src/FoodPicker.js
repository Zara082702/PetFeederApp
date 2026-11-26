import React from 'react';
import { Modal, View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from './theme';
import { ItemTile } from './components';
import { allergenMatches, stockInfo, badgeFor } from './utils';


export default function FoodPicker({ visible, items, allergies, selectedId, onPick, onClose }) {
  const rows = items
    .map((it) => ({ it, bad: allergenMatches(it, allergies), info: stockInfo(it) }))
    .sort((a, b) => (a.bad.length > 0 ? 1 : 0) - (b.bad.length > 0 ? 1 : 0));

  return (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.head}>
            <Text style={styles.title}>Food of the day</Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <Ionicons name="close" size={24} color={colors.ink} />
            </Pressable>
          </View>
          <Text style={styles.hint}>Choose one food for today. You can change it again today.</Text>

          <ScrollView style={{ maxHeight: 420 }} showsVerticalScrollIndicator={false}>
            {rows.length === 0 ? (
              <Text style={styles.empty}>Add a food to your inventory first.</Text>
            ) : (
              rows.map(({ it, bad, info }) => {
                const b = badgeFor(info);
                const selected = it.id === selectedId;
                return (
                  <Pressable
                    key={it.id}
                    onPress={() => onPick(it)}
                    style={({ pressed }) => [styles.row, selected && styles.rowOn, { opacity: pressed ? 0.85 : 1 }]}
                  >
                    <ItemTile item={it} size={46} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.name} numberOfLines={1}>
                        {it.name}
                      </Text>
                      {bad.length > 0 ? (
                        <View style={styles.warnRow}>
                          <Ionicons name="warning" size={12} color={colors.danger} />
                          <Text style={styles.warnText} numberOfLines={1}>
                            Contains {bad.join(', ')}
                          </Text>
                        </View>
                      ) : (
                        <Text style={styles.sub} numberOfLines={1}>
                          {it.brand ? `${it.brand} · ` : ''}
                          {b.text}
                        </Text>
                      )}
                    </View>
                    {selected ? <Ionicons name="checkmark-circle" size={24} color={colors.ink} /> : null}
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.bg,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
    paddingBottom: 34,
  },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '900', color: colors.ink },
  hint: { fontSize: 13, color: colors.sub, marginTop: 4, marginBottom: 14 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 10,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  rowOn: { borderColor: colors.ink },
  name: { fontSize: 15, fontWeight: '800', color: colors.ink },
  sub: { fontSize: 12, color: colors.sub, marginTop: 2 },
  warnRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  warnText: { fontSize: 12, fontWeight: '700', color: colors.danger, marginLeft: 4, flexShrink: 1 },
  empty: { fontSize: 13, color: colors.sub, paddingVertical: 20, textAlign: 'center' },
});
