
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/styles/colors";
import { getAppointmentDetails } from "@/services/appointmentService";

type AppointmentDetailsData =
    Awaited<ReturnType<typeof getAppointmentDetails>>;

type AppointmentDetailsProps = {
    details: AppointmentDetailsData | null;
    petName?: string | null;
};

export default function AppointmentDetails({
    details,
    petName,
}: AppointmentDetailsProps) {
    if (!details) {
        return (
            <Text style={styles.cardText}>
                Loading appointment details...
            </Text>
        );
    }

    return (
        <>
            <Text style={styles.title}>
                {details.appointment_title}
            </Text>

            {petName ? (
                <Text style={styles.petName}>
                    🐾 {petName}
                </Text>
            ) : null}

            <View style={styles.dateBox}>
                <Text style={styles.dateText}>
                    📅 {details.appointment_date.slice(0, 10)}
                </Text>

                <Text style={styles.dateText}>
                    🕒 {details.appointment_date.slice(11, 16)}
                </Text>
            </View>

            <Text style={styles.label}>PROVIDER</Text>
            <Text style={styles.value}>
                {details.provider_name || "Not specified"}
            </Text>

            <Text style={styles.label}>LOCATION</Text>
            <Text style={styles.value}>
                {details.location || "Not specified"}
            </Text>

            <Text style={styles.label}>NOTES</Text>
            <Text style={styles.value}>
                {details.notes || "None"}
            </Text>

            <Text style={styles.status}>
                Status: {details.status}
            </Text>
        </>
    );
}

const styles = StyleSheet.create({
    cardText: {
        fontSize: 16,
        color: colors.accentContrast,
        fontWeight: "600",
    },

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
        gap: 8,
        marginBottom: 8,
    },

    dateText: {
        fontSize: 16,
        fontWeight: "600",
        color: colors.brand,
    },

    label: {
        fontSize: 12,
        fontWeight: "700",
        color: colors.brand,
        marginTop: 8,
    },

    value: {
        fontSize: 16,
        color: colors.accentContrast,
    },

    status: {
        fontSize: 14,
        fontWeight: "700",
        color: colors.brand,
        marginTop: 12,
    },
});
