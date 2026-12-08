
import { supabase } from "@/lib/supabase";

// -----------------------------------------------------
// Complete Reminder
// -----------------------------------------------------

// Marks an existing reminder as completed.
export async function completeReminder(reminderId: number) {
  const { error } = await supabase
    .from("reminders")
    .update({ is_completed: true })
    .eq("reminder_id", reminderId);

  if (error) {
    throw error;
  }
}


// -----------------------------------------------------
// Delete Reminder
// -----------------------------------------------------

// Deletes an existing reminder.
export async function deleteReminder(reminderId: number) {
  const { error } = await supabase
    .from("reminders")
    .delete()
    .eq("reminder_id", reminderId);

  if (error) {
    throw error;
  }
}


// -----------------------------------------------------
// Get Upcoming Reminders
// -----------------------------------------------------

// Retrieves upcoming reminders for a specific owner.
export async function getUpcomingReminders(ownerId: number) {
  const { data, error } = await supabase
    .from("upcoming_reminders")
    .select("reminder_id, pet_name, reminder_title, due_date")
    .eq("owner_id", ownerId)
    .order("due_date");

  if (error) {
    throw error;
  }

  return data ?? [];
}


// -----------------------------------------------------
// Get Reminder Details
// -----------------------------------------------------

// Retrieves the information needed to edit a reminder.
export async function getReminderDetails(reminderId: number) {
  const { data, error } = await supabase
    .from("reminders")
    .select(
      "reminder_id, pet_id, reminder_type_id, reminder_title, due_date"
    )
    .eq("reminder_id", reminderId)
    .single();

  if (error) {
    throw error;
  }

  return data;
}


// -----------------------------------------------------
// Create Reminder
// -----------------------------------------------------

type ReminderData = {
  petId: number;
  reminderTypeId: number;
  title: string;
  dueDate: string | null;
};

// Creates a new reminder in the database.
export async function createReminder(reminder: ReminderData) {
  const { error } = await supabase
    .from("reminders")
    .insert({
      pet_id: reminder.petId,
      reminder_title: reminder.title,
      reminder_type_id: reminder.reminderTypeId,
      due_date: reminder.dueDate,
      is_completed: false,
    });

  if (error) {
    throw error;
  }
}


// -----------------------------------------------------
// Update Reminder
// -----------------------------------------------------

// Updates an existing reminder without creating a new one.
export async function updateReminder(
  reminderId: number,
  reminder: ReminderData
) {
  const { data, error } = await supabase
    .from("reminders")
    .update({
      pet_id: reminder.petId,
      reminder_type_id: reminder.reminderTypeId,
      reminder_title: reminder.title,
      due_date: reminder.dueDate,
    })
    .eq("reminder_id", reminderId)
    .select("reminder_id")
    .single();

  if (error) {
    throw error;
  }

  return data;
}
