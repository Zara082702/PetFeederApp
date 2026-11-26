import React from 'react';
import { View, Text, Pressable, TextInput, Modal, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow, categoryOf } from './theme';

export function Logo({ size = 28 }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ fontSize: size, fontWeight: '900', color: colors.ink, letterSpacing: -1 }}>PetArduino</Text>
      <Ionicons name="paw" size={size * 0.85} color={colors.ink} style={{ marginLeft: 5 }} />
    </View>
  );
}

// Round floating button (white or black)
export function RoundButton({ icon, onPress, dark, size = 46, dot, iconSize }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: dark ? colors.ink : colors.card,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: pressed ? 0.8 : 1,
        },
        shadow,
      ]}
    >
      <Ionicons name={icon} size={iconSize || size * 0.45} color={dark ? '#fff' : colors.ink} />
      {dot ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

export function Chip({ label, icon, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      {icon ? (
        <Ionicons name={icon} size={16} color={active ? '#fff' : colors.ink} style={{ marginRight: 6 }} />
      ) : null}
      <Text style={[styles.chipText, active && { color: '#fff' }]}>{label}</Text>
    </Pressable>
  );
}

export function PillButton({ label, onPress, dark, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: dark ? colors.ink : colors.soft, opacity: pressed ? 0.85 : 1 },
        style,
      ]}
    >
      <Text style={[styles.pillText, { color: dark ? '#fff' : colors.sub }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, style, ...props }) {
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.mute} style={styles.input} {...props} />
    </View>
  );
}

// Square icon tile that stands in for a product photo (the app works offline, so no images needed)
export function ItemTile({ item, size = 56 }) {
  const cat = categoryOf(item.category);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.3,
        backgroundColor: colors.soft,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={cat.icon} size={size * 0.46} color={colors.ink} />
    </View>
  );
}

// Works on phone AND web (Alert.alert does not work on web, so we use our own popup)
export function ConfirmModal({ visible, title, message, confirmText = 'Delete', onConfirm, onCancel }) {
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={[styles.box, shadow]}>
          <Text style={styles.boxTitle}>{title}</Text>
          <Text style={styles.boxMsg}>{message}</Text>
          <View style={{ flexDirection: 'row', marginTop: 20 }}>
            <PillButton label="Cancel" onPress={onCancel} style={{ flex: 1, marginRight: 10 }} />
            <PillButton label={confirmText} onPress={onConfirm} dark style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    top: 11,
    right: 12,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.danger,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    height: 44,
    borderRadius: 22,
    marginRight: 10,
  },
  chipActive: { backgroundColor: colors.ink },
  chipText: { fontSize: 14, fontWeight: '700', color: colors.ink },
  pill: {
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  pillText: { fontSize: 15, fontWeight: '800' },
  label: { fontSize: 13, fontWeight: '700', color: colors.ink, marginBottom: 6, marginLeft: 4 },
  input: {
    backgroundColor: colors.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 15,
    color: colors.ink,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  box: { width: '100%', maxWidth: 360, backgroundColor: colors.card, borderRadius: 28, padding: 24 },
  boxTitle: { fontSize: 20, fontWeight: '900', color: colors.ink },
  boxMsg: { fontSize: 14, color: colors.sub, marginTop: 8, lineHeight: 20 },
});
