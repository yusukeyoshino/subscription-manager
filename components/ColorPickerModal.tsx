import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

const clampHex = (hex: string) => {
  const h = (hex || "").toUpperCase();
  return /^#[0-9A-F]{6}$/.test(h) ? h : "#FFFFFF";
};

// HSL -> HEX
function hslToHex(h: number, s: number, l: number) {
  s /= 100;
  l /= 100;

  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  const r = Math.round(255 * f(0));
  const g = Math.round(255 * f(8));
  const b = Math.round(255 * f(4));

  return `#${[r, g, b]
    .map((x) => x.toString(16).padStart(2, "0").toUpperCase())
    .join("")}`;
}

// Palette: first row grayscale, then hue rows
function buildGridColors(cols = 12, hueRows = 9) {
  const colors: string[] = [];

  // grayscale row
  for (let c = 0; c < cols; c++) {
    const v = Math.round((c / (cols - 1)) * 255);
    const hex = v.toString(16).padStart(2, "0").toUpperCase();
    colors.push(`#${hex}${hex}${hex}`);
  }

  // hue rows
  for (let r = 0; r < hueRows; r++) {
    const hue = (r / Math.max(1, hueRows - 1)) * 300;
    for (let c = 0; c < cols; c++) {
      const l = 26 + (c / (cols - 1)) * 62;
      colors.push(hslToHex(hue, 85, l));
    }
  }

  return colors;
}

export default function ColorPickerModal({
  visible,
  initialColor,
  onClose,
  onPick,
}: {
  visible: boolean;
  initialColor: string;
  onClose: () => void;
  onPick: (hex: string) => void;
}) {
  const COLS = 12;
  const HUE_ROWS = 9;
  const ROWS = 1 + HUE_ROWS;

  const colors = useMemo(() => buildGridColors(COLS, HUE_ROWS), []);
  const [selected, setSelected] = useState(clampHex(initialColor));

  const [frameW, setFrameW] = useState(0);
  const cell = frameW > 0 ? Math.floor(frameW / COLS) : 24;
  const gridW = cell * COLS;
  const gridH = cell * ROWS;

  const gridRef = useRef<View>(null);
  const gridAbs = useRef({ x: 0, y: 0 });
  const lastIdxRef = useRef<number>(-1);

  useEffect(() => {
    if (visible) {
      setSelected(clampHex(initialColor));
      lastIdxRef.current = -1;
    }
  }, [visible, initialColor]);

  const measureGrid = () => {
    gridRef.current?.measureInWindow((x, y) => {
      gridAbs.current = { x, y };
    });
  };

  const pickIdx = (idx: number) => {
    if (idx < 0 || idx >= colors.length) return;
    if (lastIdxRef.current === idx) return;

    lastIdxRef.current = idx;
    const hex = colors[idx];
    setSelected(hex);
    onPick(hex); // live update; parent MUST NOT close modal in onPick
  };

  const idxFromPage = (pageX: number, pageY: number) => {
    const localX = pageX - gridAbs.current.x;
    const localY = pageY - gridAbs.current.y;

    if (cell <= 0) return -1;
    if (localX < 0 || localY < 0) return -1;
    if (localX >= gridW || localY >= gridH) return -1;

    const col = Math.min(COLS - 1, Math.max(0, Math.floor(localX / cell)));
    const row = Math.min(ROWS - 1, Math.max(0, Math.floor(localY / cell)));
    return row * COLS + col;
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (e) => {
          lastIdxRef.current = -1;
          measureGrid();

          const idx = idxFromPage(e.nativeEvent.pageX, e.nativeEvent.pageY);
          pickIdx(idx);
        },
        onPanResponderMove: (e) => {
          const idx = idxFromPage(e.nativeEvent.pageX, e.nativeEvent.pageY);
          pickIdx(idx);
        },
        onPanResponderTerminationRequest: () => false,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cell, gridW, gridH]
  );

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Ionicons name="color-palette" size={18} color="#60A5FA" />
              <Text style={styles.title}>Colors</Text>
            </View>

            <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color="#fff" />
            </Pressable>
          </View>

          {/* Grid container (NO overlay inside it) */}
          <View
            style={styles.gridFrame}
            onLayout={(e) => setFrameW(e.nativeEvent.layout.width)}
          >
            <View
              ref={gridRef}
              style={[
                styles.grid,
                {
                  width: gridW,
                  height: gridH,
                  opacity: frameW > 0 ? 1 : 0,
                },
              ]}
              onLayout={measureGrid}
              {...panResponder.panHandlers}
            >
              {colors.map((hex, idx) => {
                const isSelected = hex === selected;
                return (
                  <View
                    key={`${hex}-${idx}`}
                    style={[
                      { width: cell, height: cell, backgroundColor: hex },
                      isSelected && styles.selectedCell,
                    ]}
                  />
                );
              })}
            </View>
          </View>

          {/* Bottom preview + Done (outside grid, so it can’t affect coordinates) */}
          <View style={styles.bottom}>
            <View style={styles.previewLeft}>
              <View
                style={[styles.previewSwatch, { backgroundColor: selected }]}
              />
              <Text style={styles.hexText}>{selected}</Text>
            </View>

            <Pressable
              onPress={onClose}
              style={({ pressed }) => [
                styles.doneBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Text style={styles.doneText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    height: "88%",
    backgroundColor: "#2B2B2B",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    overflow: "hidden",
  },
  header: {
    height: 56,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { color: "#fff", fontSize: 18, fontWeight: "900" },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },

  gridFrame: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },

  grid: { flexDirection: "row", flexWrap: "wrap" },

  selectedCell: { borderWidth: 2, borderColor: "#FFFFFF" },

  bottom: {
    height: 74,
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  previewLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  previewSwatch: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
  },
  hexText: { color: "#fff", fontWeight: "900" },

  doneBtn: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  doneText: { color: "#fff", fontWeight: "900" },
});
