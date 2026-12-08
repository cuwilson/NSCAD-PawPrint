
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { supabase } from "@/lib/supabase";
import FormField from "@/components/small-elements/FormField";
import FormDropdown from "@/components/small-elements/FormDropdown";
import { getOwnerPets } from "@/services/petService";
import {
    createReminder,
    getReminderDetails,
    updateReminder,
} from "@/services/reminderService";
import { colors } from "@/styles/colors";
import { scale } from "@/styles/sizes";
import {
    isRequired,
    isValidLength,
    isValidDate,
} from "@/utils/validation";

type ReminderFormProps = {
    ownerId: number;
    petId?: number;
    reminderId?: number;
    onSuccess: () => void;
};

type PetOption = {
    pet_id: number;
    name: string;
};

type ReminderType = {
    reminder_type_id: number;
    type_name: string;
};

export default function ReminderForm({
    ownerId,
    petId,
    reminderId,
    onSuccess,
}: ReminderFormProps) {
    const [pets, setPets] = useState<PetOption[]>([]);
    const [reminderTypes, setReminderTypes] = useState<ReminderType[]>([]);

    const [selectedPetId, setSelectedPetId] =
        useState<number | string | null>(null);
    const [reminderTypeId, setReminderTypeId] =
        useState<number | string | null>(null);

    const [title, setTitle] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [message, setMessage] = useState("");

    const [isLoading, setIsLoading] = useState(
        reminderId != null
    );
    const [isSaving, setIsSaving] = useState(false);

    const isEditing = reminderId != null;

    // Pet dashboard: use the current pet.
    // Main dashboard: use the dropdown selection.
    const reminderPetId = petId ?? selectedPetId;

    // Load pets only when the dropdown is needed.
    useEffect(() => {
        if (petId != null) return;

        async function loadPets() {
            try {
                const data = await getOwnerPets(ownerId);
                setPets(data);
            } catch (error) {
                setMessage("Unable to load pets.");
            }
        }

        loadPets();
    }, [ownerId, petId]);

    // Load reminder types for both Add and Edit.
    useEffect(() => {
        async function loadReminderTypes() {
            const { data, error } = await supabase
                .from("reminder_types")
                .select("reminder_type_id, type_name")
                .order("type_name");

            if (error) {
                setMessage("Unable to load reminder types.");
                return;
            }

            setReminderTypes(data ?? []);
        }

        loadReminderTypes();
    }, []);

    // Populate the form when editing an existing reminder.
    useEffect(() => {
        let cancelled = false;

        async function loadExistingReminder() {
            if (reminderId == null) {
                setSelectedPetId(null);
                setReminderTypeId(null);
                setTitle("");
                setDueDate("");
                setMessage("");
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            setMessage("");

            try {
                const reminder = await getReminderDetails(reminderId);

                if (cancelled) return;

                // On a pet dashboard, the reminder must belong
                // to the pet currently being viewed.
                if (petId != null && reminder.pet_id !== petId) {
                    setMessage("This reminder does not belong to this pet.");
                    return;
                }

                setSelectedPetId(reminder.pet_id);
                setReminderTypeId(reminder.reminder_type_id);
                setTitle(reminder.reminder_title);
                setDueDate(reminder.due_date ?? "");
            } catch (error) {
                if (!cancelled) {
                    setMessage(
                        error instanceof Error
                            ? error.message
                            : "Unable to load reminder details."
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        }

        loadExistingReminder();

        return () => {
            cancelled = true;
        };
    }, [reminderId, petId]);

    async function saveReminder() {
        if (isSaving || isLoading) return;

        if (
            !reminderPetId ||
            !reminderTypeId ||
            !isRequired(title)
        ) {
            setMessage("Please fill out all required fields.");
            return;
        }

        if (!isValidLength(title, 100)) {
            setMessage("Reminder title must be 100 characters or less.");
            return;
        }

        // Due date is optional.
        if (dueDate.trim() && !isValidDate(dueDate.trim())) {
            setMessage("Please enter a valid date (YYYY-MM-DD).");
            return;
        }

        setIsSaving(true);
        setMessage("");

        const reminderData = {
            petId: Number(reminderPetId),
            reminderTypeId: Number(reminderTypeId),
            title: title.trim(),
            dueDate: dueDate.trim() || null,
        };

        try {
            if (reminderId != null) {
                await updateReminder(reminderId, reminderData);
            } else {
                await createReminder(reminderData);
            }

            onSuccess();
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Unable to save reminder."
            );
        } finally {
            setIsSaving(false);
        }
    }

    if (isLoading) {
        return <Text style={styles.message}>Loading reminder...</Text>;
    }

    return (
        <>
            {/* Only show pet selection on the main dashboard. */}
            {petId == null ? (
                <FormDropdown
                    label="Pet *"
                    selectedValue={selectedPetId}
                    placeholder="Choose a pet"
                    options={pets.map((pet) => ({
                        label: pet.name,
                        value: pet.pet_id,
                    }))}
                    onValueChange={setSelectedPetId}
                />
            ) : null}

            <FormDropdown
                label="Reminder Type *"
                selectedValue={reminderTypeId}
                placeholder="Choose a reminder type"
                options={reminderTypes.map((type) => ({
                    label: type.type_name,
                    value: type.reminder_type_id,
                }))}
                onValueChange={setReminderTypeId}
            />

            <FormField
                label="Reminder Title *"
                value={title}
                onChangeText={setTitle}
                placeholder="Example: Give flea medication"
            />

            <FormField
                label="Due Date"
                value={dueDate}
                onChangeText={setDueDate}
                placeholder="YYYY-MM-DD"
            />

            <Pressable
                style={styles.button}
                onPress={saveReminder}
                disabled={isSaving || Boolean(message && isEditing && !title)}
            >
                <Text style={styles.buttonText}>
                    {isSaving
                        ? "Saving..."
                        : isEditing
                            ? "Save Changes"
                            : "Save Reminder"}
                </Text>
            </Pressable>

            {message ? (
                <Text style={styles.message}>{message}</Text>
            ) : null}
        </>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: colors.accent,
        padding: scale(14),
        borderRadius: scale(14),
        alignItems: "center",
        marginTop: scale(8),
    },

    buttonText: {
        color: colors.background,
        fontWeight: "800",
    },

    message: {
        color: colors.accent,
        textAlign: "center",
    },
});
