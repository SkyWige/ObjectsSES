import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { editMark, Item, markDate } from './checklist';
import { Colors } from './theme';

const pad = (value: number) => String(value).padStart(2, '0');
type Props = { item: Item; colors: Colors; onUpdate: (update: (item: Item) => Item) => void };

export function MarkHistory({ item, colors, onUpdate }: Props) {
  const [edit, setEdit] = useState<{ index: number; original: number } | null>(null);
  const [date, setDate] = useState('');
  const [clock, setClock] = useState('');
  const entries = (item.history ?? []).map((time, index) => ({ time, index })).sort((a, b) => b.time - a.time);
  const start = (index: number, original: number) => {
    const when = new Date(original);
    setDate(`${pad(when.getDate())}.${pad(when.getMonth() + 1)}.${when.getFullYear()}`);
    setClock(`${pad(when.getHours())}:${pad(when.getMinutes())}`);
    setEdit({ index, original });
  };
  const parsed = edit ? markDate(date, clock) : null;
  return <View>
    <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>История отметок</Text>
    {!entries.length && <Text style={{ color: colors.muted }}>Пока нет сохранённых отметок</Text>}
    {entries.map(({ time, index }) => edit?.index === index && edit.original === time ? (
      <View key={index} style={{ gap: 6 }}>
        <Text style={{ color: colors.text }}>Дата и время отметки</Text>
        <View style={styles.line}>
          <TextInput accessibilityLabel="Дата в формате ДД.ММ.ГГГГ" placeholder="ДД.ММ.ГГГГ" value={date}
            onChangeText={setDate} maxLength={10} selectTextOnFocus style={[styles.input, { color: colors.text, borderColor: colors.line }]} />
          <TextInput accessibilityLabel="Время в формате ЧЧ:ММ" placeholder="ЧЧ:ММ" value={clock}
            onChangeText={setClock} maxLength={5} selectTextOnFocus style={[styles.input, { color: colors.text, borderColor: colors.line }]} />
        </View>
        {parsed === null && <Text style={{ color: colors.danger }}>Введите дату ДД.ММ.ГГГГ и время ЧЧ:ММ.</Text>}
        <View style={styles.line}>
          <Pressable accessibilityRole="button" disabled={parsed === null} style={styles.button} onPress={() => {
            if (parsed === null) return;
            onUpdate(current => editMark(current, index, time, parsed));
            setEdit(null);
          }}><Text style={{ color: parsed === null ? colors.muted : colors.accent }}>Сохранить</Text></Pressable>
          <Pressable accessibilityRole="button" style={styles.button} onPress={() => setEdit(null)}>
            <Text style={{ color: colors.accent }}>Отмена</Text>
          </Pressable>
        </View>
      </View>
    ) : <Pressable key={index} accessibilityRole="button" accessibilityLabel={`Изменить отметку ${new Date(time).toLocaleString('ru-RU')}`}
      onPress={() => start(index, time)} style={styles.line}>
      <Text style={{ flex: 1, color: colors.text }}>{new Date(time).toLocaleString('ru-RU')}</Text>
      <Text style={{ color: colors.accent }}>Изменить</Text>
    </Pressable>)}
  </View>;
}
const styles = StyleSheet.create({
  heading: { fontSize: 16, fontWeight: '700', marginTop: 20, marginBottom: 8 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 },
  input: { flex: 1, borderWidth: 1, borderRadius: 6, minHeight: 44, paddingHorizontal: 8 },
  button: { minHeight: 44, justifyContent: 'center' },
});
