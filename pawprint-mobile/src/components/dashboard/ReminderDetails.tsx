
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "@/styles/colors";
import { globalStyles } from "@/styles/global";

type ReminderDetailsProps = {
    title: string;
    petName: string;
    dueDate?: string | null;
    onEdit: () => void;
    onComplete: () => void;
    onDelete: () => void;
};

export default function ReminderDetails({
    title,
    petName,
    dueDate,
    onEdit,
    onComplete,
    onDelete,
}: ReminderDetailsProps) {
    return (
        <>
            <Text style={styles.title}>{title}</Text>

            <Text style={styles.petName}>
                🐾 {petName}
            </Text>

            <View style={styles.dateBox}>
                <Text style={styles.dateText}>
                    📅 Due: {dueDate || "No due date"}
                </Text>
            </View>

            <View style={styles.actions}>
                <Pressable
                    style={styles.actionButton}
                    onPress={onEdit}
                >
                    <Text style={globalStyles.smallButtonText}>
                        Edit
                    </Text>
                </Pressable>

                <Pressable
                    style={styles.actionButton}
                    onPress={onComplete}
                >
                    <Text style={globalStyles.smallButtonText}>
                        Complete
                    </Text>
                </Pressable>

                <Pressable
                    style={styles.deleteButton}
                    onPress={onDelete}
                >
                    <Text style={globalStyles.deleteButtonText}>
                        Delete
                    </Text>
                </Pressable>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    title: {
        fontSize: 24,
        fontWeight: "800",
        color: colors.brand,
    },

    petName: {
        fontSize: 16,
        color: colors.accentContrast,
        marginBottom: 8,
    },

    dateBox: {
        backgroundColor: colors.tileBackground,
        borderRadius: 12,
        padding: 14,
        marginBottom: 8,
    },

    dateText: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.brand,
    },

    actions: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
        marginTop: 16,
        justifyContent: "space-between",
    },

    actionButton: {
        backgroundColor: colors.brand,
        padding: 10,
        borderRadius: 12,
        alignItems: "center",
    },

    deleteButton: {
        backgroundColor: colors.accent,
        padding: 10,
        borderRadius: 12,
        alignItems: "center",
    },
});
