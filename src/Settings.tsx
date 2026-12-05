import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Checklist, monthlyReminder, MonthlyReminder, TEXT_COLOR_NAMES, TextColorName } from './checklist';
import { TEXT_COLORS, TEXT_COLOR_LABELS, THEMES, ThemeName } from './theme';

type Props = {
  list: Checklist;
  theme: ThemeName;
  onClose: () => void;
  onSave: (reminder: MonthlyReminder, color: TextColorName) => void;
};

export function Settings({ list, theme, onClose, onSave }: Props) {
  const colors = THEMES[theme];
  const insets = useSafeAreaInsets();
  const initial = monthlyReminder(list);
  const [enabled, setEnabled] = useState(initial.enabled);
  const [day, setDay] = useState(String(initial.day));
  const [hour, setHour] = useState(String(initial.hour).padStart(2, '0'));
  const [minute, setMinute] = useState(String(initial.minute).padStart(2, '0'));
  const [color, setColor] = useState<TextColorName>(list.checkedColor ?? 'gray');
  const fields = [
    { label: 'Число месяца', value: day, set: setDay, min: 1, max: 31 },
    { label: 'Часы', value: hour, set: setHour, min: 0, max: 23 },
    { label: 'Минуты', value: minute, set: setMinute, min: 0, max: 59 },
  ];
  const valid = fields.every(({ value, min, max }) =>
    /^\d{1,2}$/.test(value) && Number(value) >= min && Number(value) <= max);
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <ScrollView keyboardShouldPersistTaps="handled" style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20, gap: 14 }}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>Настройки</Text>
        <View style={styles.line}>
          <Text style={[styles.label, { color: colors.text, flex: 1 }]}>Напоминать снять галочки</Text>
          <Switch accessibilityLabel="Напоминать снять галочки" value={enabled} onValueChange={setEnabled} />
        </View>
        {enabled && <>
          <View style={styles.line}>
            {fields.map(({ label, value, set }) => (
              <View key={label} style={{ flex: 1 }}>
                <Text style={{ color: colors.muted }}>{label}</Text>
                <TextInput accessibilityLabel={label} keyboardType="number-pad" maxLength={2}
                  value={value} onChangeText={set} style={[styles.field, { color: colors.text, borderColor: colors.line }]} />
              </View>
            ))}
          </View>
          <Text style={{ color: valid ? colors.muted : colors.danger }}>
            {valid ? 'Если такого числа в месяце нет, напомним в последний день.' : 'Введите число от 1 до 31 и время от 00:00 до 23:59.'}
          </Text>
        </>}
        <Text accessibilityRole="header" style={[styles.label, { color: colors.text }]}>Цвет отмеченных записей</Text>
        <View style={styles.palette}>
          {TEXT_COLOR_NAMES.map((name) => (
            <Pressable key={name} accessibilityRole="radio" aria-checked={color === name} onPress={() => setColor(name)}
              style={[styles.choice, { borderColor: name === color ? colors.accent : colors.line }]}>
              <Text style={{ color: TEXT_COLORS[theme][name] }}>{name === color ? '✓ ' : ''}{TEXT_COLOR_LABELS[name]}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable accessibilityRole="button" disabled={enabled && !valid}
          onPress={() => onSave({ ...(valid ? { day: +day, hour: +hour, minute: +minute } : initial), enabled }, color)}
          style={[styles.choice, { backgroundColor: enabled && !valid ? colors.muted : colors.accent }]}>
          <Text style={{ color: colors.onAccent }}>Сохранить</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onClose} style={styles.cancel}>
          <Text style={{ color: colors.accent }}>Отмена</Text>
        </Pressable>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '700' },
  label: { fontSize: 17, fontWeight: '600' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  field: { borderBottomWidth: 1, minHeight: 44, fontSize: 18 },
  palette: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { minHeight: 44, borderRadius: 8, borderWidth: 1, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  cancel: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
});
