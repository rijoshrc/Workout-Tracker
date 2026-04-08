import { Feather } from "@expo/vector-icons";
import React, { ComponentProps } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Colors from "@/constants/colors";

export interface AppDialogProps {
  visible: boolean;
  title: string;
  message: string;
  icon?: ComponentProps<typeof Feather>["name"];
  primaryLabel: string;
  secondaryLabel?: string;
  /** When true, primary button uses error styling (e.g. discard) */
  primaryDestructive?: boolean;
  onPrimary: () => void;
  onSecondary?: () => void;
  onRequestClose: () => void;
}

export default function AppDialog({
  visible,
  title,
  message,
  icon,
  primaryLabel,
  secondaryLabel,
  primaryDestructive,
  onPrimary,
  onSecondary,
  onRequestClose,
}: AppDialogProps) {
  const showSecondary = Boolean(secondaryLabel && onSecondary);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onRequestClose}
    >
      <View style={styles.root}>
        <Pressable
          style={[StyleSheet.absoluteFill, styles.backdropTint]}
          onPress={onRequestClose}
          accessibilityRole="button"
          accessibilityLabel="Close dialog"
        />
        <View style={styles.sheetWrap} pointerEvents="box-none">
          <View style={styles.sheet}>
            {icon ? (
              <View style={[styles.iconCircle, primaryDestructive && styles.iconCircleDanger]}>
                <Feather
                  name={icon}
                  size={26}
                  color={primaryDestructive ? Colors.error : Colors.accent}
                />
              </View>
            ) : null}
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.message}>{message}</Text>
            <View style={[styles.actions, !showSecondary && styles.actionsSingle]}>
              {showSecondary ? (
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={() => {
                    onSecondary?.();
                  }}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnSecondaryText}>{secondaryLabel}</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                style={[
                  styles.btnPrimary,
                  showSecondary && styles.btnPrimaryFlex,
                  !showSecondary && styles.btnPrimaryFullWidth,
                  primaryDestructive && styles.btnPrimaryDanger,
                ]}
                onPress={onPrimary}
                activeOpacity={0.85}
              >
                <Text
                  style={[
                    styles.btnPrimaryText,
                    primaryDestructive && styles.btnPrimaryTextOnDanger,
                  ]}
                >
                  {primaryLabel}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 28,
  },
  backdropTint: {
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  sheetWrap: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
  sheet: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 12,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(0,212,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 14,
  },
  iconCircleDanger: {
    backgroundColor: "rgba(255,82,82,0.12)",
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: Colors.textPrimary,
    textAlign: "center",
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
    textAlign: "center",
    marginBottom: 22,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionsSingle: {
    flexDirection: "column",
  },
  btnSecondary: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.bg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  btnSecondaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.textSecondary,
  },
  btnPrimary: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  btnPrimaryFlex: {
    minWidth: 0,
  },
  btnPrimaryFullWidth: {
    alignSelf: "stretch",
  },
  btnPrimaryDanger: {
    backgroundColor: Colors.error,
  },
  btnPrimaryText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.bg,
  },
  btnPrimaryTextOnDanger: {
    color: "#fff",
  },
});
