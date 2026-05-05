import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Task, TaskFilter } from '../types';
import { useCreateTask, useUpdateTask } from '../hooks/useTasks';
import { colors, spacing, radius } from './theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  filter: TaskFilter;
  editTask?: Task | null;
}

const TaskForm = ({ visible, onClose, filter, editTask }: Props) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [titleError, setTitleError] = useState('');
  const [titleFocused, setTitleFocused] = useState(false);
  const [descFocused, setDescFocused] = useState(false);

  const createTask = useCreateTask(filter);
  const updateTask = useUpdateTask(filter);

  const isEditing = Boolean(editTask);
  const isPending = createTask.isPending || updateTask.isPending;

  useEffect(() => {
    if (visible) {
      setTitle(editTask?.title ?? '');
      setDescription(editTask?.description ?? '');
      setTitleError('');
    }
  }, [visible, editTask]);

  const handleSave = () => {
    if (!title.trim()) {
      setTitleError('Title is required');
      return;
    }
    setTitleError('');
    const payload = { title: title.trim(), description: description.trim() || undefined };

    if (isEditing && editTask) {
      updateTask.mutate(
        { id: editTask._id, payload },
        { onSuccess: onClose }
      );
    } else {
      createTask.mutate(payload, { onSuccess: onClose });
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.sheet}
        >
          <View style={styles.handle} />
          <Text style={styles.heading}>{isEditing ? 'Edit Task' : 'New Task'}</Text>

          <Text style={styles.label}>Title *</Text>
          <TextInput
            style={[
              styles.input,
              titleFocused && styles.inputFocused,
              titleError ? styles.inputError : null,
            ]}
            placeholder="What needs to be done?"
            placeholderTextColor={colors.muted}
            value={title}
            onChangeText={(t) => { setTitle(t); if (t.trim()) setTitleError(''); }}
            onFocus={() => setTitleFocused(true)}
            onBlur={() => setTitleFocused(false)}
            maxLength={100}
            returnKeyType="next"
          />
          {titleError ? <Text style={styles.errorText}>{titleError}</Text> : null}

          <Text style={styles.label}>Description (optional)</Text>
          <TextInput
            style={[
              styles.input,
              styles.textArea,
              descFocused && styles.inputFocused,
            ]}
            placeholder="Add more details..."
            placeholderTextColor={colors.muted}
            value={description}
            onChangeText={setDescription}
            onFocus={() => setDescFocused(true)}
            onBlur={() => setDescFocused(false)}
            multiline
            numberOfLines={4}
            maxLength={500}
            textAlignVertical="top"
          />

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              disabled={isPending}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveBtn, isPending && styles.btnDisabled]}
              onPress={handleSave}
              disabled={isPending}
            >
              {isPending ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveText}>{isEditing ? 'Update' : 'Create'}</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: spacing[5],
    paddingBottom: spacing[6],
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing[4],
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing[4],
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
    marginBottom: spacing[1],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.input,
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[3],
    fontSize: 15,
    color: colors.text,
    backgroundColor: '#f8fafc',
    marginBottom: spacing[3],
  },
  inputFocused: {
    borderColor: colors.inputFocus,
    backgroundColor: '#fff',
  },
  inputError: {
    borderColor: colors.danger,
  },
  textArea: {
    height: 100,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: -spacing[2],
    marginBottom: spacing[2],
  },
  actions: {
    flexDirection: 'row',
    gap: spacing[3],
    marginTop: spacing[2],
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.muted,
  },
  saveBtn: {
    flex: 1,
    paddingVertical: spacing[3],
    borderRadius: radius.button,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  btnDisabled: {
    opacity: 0.6,
  },
  saveText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
  },
});

export default TaskForm;
