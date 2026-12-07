import { useEffect, useRef, useState } from 'react';
import { FlatList, GestureResponderEvent, StyleSheet, Text, View } from 'react-native';
import { Item } from './checklist';
import { rowTextColor, ThemeName, THEMES } from './theme';

const HEIGHT = 58;
const GRIP = 52;
const clamp = (value: number, max: number) => Math.max(0, Math.min(value, max));

type Drag = { id: string; from: number; to: number; grab: number; finger: number; startY: number; startPageY: number };
type Props = { items: Item[]; theme: ThemeName; checkedColor?: Item['color']; onDrop: (id: string, target: string) => void };

export function ReorderList({ items, theme, checkedColor, onDrop }: Props) {
  const list = useRef<FlatList<Item>>(null);
  const [height, setHeight] = useState(0);
  const offset = useRef(0);
  const active = useRef<Drag | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const colors = THEMES[theme];

  const update = (current: Drag) => {
    const top = current.finger - current.grab + offset.current;
    const next = { ...current, to: clamp(Math.round(top / HEIGHT), items.length - 1) };
    active.current = next;
    setDrag(next);
  };

  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const timer = setInterval(() => {
      const current = active.current;
      if (!current) return;
      const edge = Math.min(56, height / 4);
      const y = current.finger;
      const speed = y < edge ? -Math.min(18, edge - y) : Math.min(18, Math.max(0, y - height + edge));
      const next = clamp(offset.current + speed, items.length * HEIGHT - height);
      if (next === offset.current) return;
      offset.current = next;
      list.current?.scrollToOffset({ offset: next, animated: false });
      const to = clamp(Math.round((next + y - current.grab) / HEIGHT), items.length - 1);
      active.current = { ...current, to };
      setDrag(active.current);
    }, 24);
    return () => clearInterval(timer);
  }, [dragging, items.length, height]);

  const cancel = () => { active.current = null; setDrag(null); };
  const begin = (event: GestureResponderEvent) => {
    const { locationY, pageY } = event.nativeEvent;
    const position = locationY + offset.current;
    const from = Math.floor(position / HEIGHT);
    if (!items[from]) return;
    update({ id: items[from].id, from, to: from, grab: position % HEIGHT, finger: locationY, startPageY: pageY, startY: locationY });
  };
  const move = (event: GestureResponderEvent) => {
    const current = active.current;
    if (current) update({ ...current, finger: current.startY + event.nativeEvent.pageY - current.startPageY });
  };
  const finish = (event: GestureResponderEvent) => {
    move(event);
    const current = active.current;
    if (current && items[current.to]) onDrop(current.id, items[current.to].id);
    cancel();
  };
  const content = (item: Item) => (
    <>
      <Text numberOfLines={2} style={[styles.title, { color: rowTextColor(item, theme, checkedColor) }]}>{item.title}</Text>
      <Text style={[styles.grip, { color: colors.accent }]}>☰</Text>
    </>
  );
  return (
    <View style={styles.screen} onLayout={event => { setHeight(event.nativeEvent.layout.height); }}>
      <FlatList ref={list} data={items} keyExtractor={item => item.id} scrollEnabled={!dragging}
        removeClippedSubviews={false} scrollEventThrottle={16}
        onScroll={event => { if (!active.current) offset.current = event.nativeEvent.contentOffset.y; }}
        getItemLayout={(_, index) => ({ length: HEIGHT, offset: HEIGHT * index, index })}
        renderItem={({ item, index }) => {
          let shift = 0;
          if (drag && index > drag.from && index <= drag.to) shift = -HEIGHT;
          if (drag && index < drag.from && index >= drag.to) shift = HEIGHT;
          return <View style={[styles.row, { opacity: item.id === drag?.id ? 0 : 1,
            transform: [{ translateY: shift }], borderColor: colors.line, backgroundColor: colors.background }]}>
            {content(item)}
          </View>;
        }} />
      {drag && items[drag.from] && <View pointerEvents="none" style={[styles.row, styles.floating, {
        top: clamp(drag.finger - drag.grab, height - HEIGHT),
        backgroundColor: colors.bannerBackground, borderColor: colors.accent,
      }]}>{content(items[drag.from])}</View>}
      <View style={styles.touchStrip} accessibilityLabel="Ручки перетаскивания строк"
        onStartShouldSetResponder={() => true} onResponderGrant={begin} onResponderMove={move}
        onResponderRelease={finish} onResponderTerminate={cancel} onResponderTerminationRequest={() => false} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  row: { height: HEIGHT, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingLeft: 16 },
  floating: { position: 'absolute', left: 0, right: 0, borderWidth: 1, borderRadius: 6 },
  grip: { width: GRIP, textAlign: 'center', fontSize: 22 },
  title: { flex: 1, fontSize: 17, lineHeight: 23 },
  touchStrip: { position: 'absolute', top: 0, bottom: 0, right: 0, width: GRIP },
});
