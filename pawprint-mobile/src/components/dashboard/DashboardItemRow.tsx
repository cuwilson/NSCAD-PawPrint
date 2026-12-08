
import { Pressable, StyleSheet, Text, View } from "react-native";
import { globalStyles } from "@/styles/global";

type DashboardItemRowProps = {
  label: string;
  date?: string | null;
  onPress: () => void;
  onComplete?: () => void;
};

export default function DashboardItemRow({
  label,
  date,
  onPress,
  onComplete,
}: DashboardItemRowProps) {
  return (
    <Pressable
      style={globalStyles.dashboardBulletRow}
      onPress={onPress}
    >
      <Text style={globalStyles.bullet}>•</Text>

      <View style={styles.itemContent}>
        <View style={globalStyles.itemText}>
          <Text style={globalStyles.cardText}>{label}</Text>

          {date ? (
            <Text style={globalStyles.dashboardItemDate}>
              {date}
            </Text>
          ) : null}
        </View>

        {onComplete ? (
          <Pressable
            style={globalStyles.completeButton}
            onPress={onComplete}
          >
            <Text style={globalStyles.smallButtonText}>
              Done
            </Text>
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  itemContent: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "space-between",
    gap: 12,
  },
});
