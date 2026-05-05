import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task, TaskFilter } from '../types';
import { useUpdateTask, useDeleteTask } from '../hooks/useTasks';
import { colors, spacing, radius, shadow } from './theme';

interface Props {
  task: Task;
  filter: TaskFilter;
}

const formatDate = (iso: string): string => {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const TaskCard = ({ task, filter }: Props) => {
  const updateTask = useUpdateTask(filter);
  const deleteTask = useDeleteTask(filter);

  const handleToggle = () => {
    updateTask.mutate({ id: task._id, payload: { completed: !task.completed } });
  };

  const handleDelete = () => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteTask.mutate(task._id),
      },
    ]);
  };

  return (
    <View style={[styles.card, task.completed && styles.cardCompleted]}>
      <TouchableOpacity
        style={styles.checkbox}
        onPress={handleToggle}
        activeOpacity={0.7}
        accessibilityLabel={task.completed ? 'Mark as pending' : 'Mark as complete'}
      >
        <Ionicons
          name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
          size={24}
          color={task.completed ? colors.success : colors.muted}
        />
      </TouchableOpacity>

      <View style={styles.content}>
        <Text
          style={[styles.title, task.completed && styles.titleCompleted]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        {task.description ? (
          <Text style={styles.description} numberOfLines={2}>
            {task.description}
          </Text>
        ) : null}
        <Text style={styles.date}>{formatDate(task.createdAt)}</Text>
      </View>

      <TouchableOpacity
        style={styles.deleteBtn}
        onPress={handleDelete}
        activeOpacity={0.7}
        accessibilityLabel="Delete task"
      >
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: spacing[4],
    marginBottom: spacing[3],
    flexDirection: 'row',
    alignItems: 'flex-start',
    ...shadow,
  },
  cardCompleted: {
    opacity: 0.65,
  },
  checkbox: {
    marginRight: spacing[3],
    paddingTop: 2,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  titleCompleted: {
    textDecorationLine: 'line-through',
    color: colors.muted,
  },
  description: {
    fontSize: 13,
    color: colors.muted,
    marginBottom: 6,
    lineHeight: 18,
  },
  date: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
  },
  deleteBtn: {
    padding: spacing[1],
    marginLeft: spacing[2],
  },
});

export default TaskCard;
