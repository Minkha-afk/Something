import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTasks } from '../hooks/useTasks';
import { useLogout } from '../hooks/useAuth';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';
import EmptyState from '../components/EmptyState';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorBanner from '../components/ErrorBanner';
import { colors, spacing, radius, shadow } from '../components/theme';
import { Task, TaskFilter } from '../types';

const FILTERS: { label: string; value: TaskFilter }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pending', value: 'pending' },
  { label: 'Completed', value: 'completed' },
];

const TasksScreen = () => {
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [formVisible, setFormVisible] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);

  const { data: tasks, isLoading, isError, error, refetch, isRefetching } = useTasks(filter);
  const logout = useLogout();

  const handleOpenCreate = useCallback(() => {
    setEditTask(null);
    setFormVisible(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setFormVisible(false);
    setEditTask(null);
  }, []);

  const errorMessage =
    isError && error instanceof Error ? error.message : 'Failed to load tasks';

  if (isLoading) return <LoadingSpinner />;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>My Tasks</Text>
          <Text style={styles.headerSub}>
            {tasks?.length ?? 0} task{(tasks?.length ?? 0) !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={logout}
          accessibilityLabel="Logout"
        >
          <Ionicons name="log-out-outline" size={22} color={colors.muted} />
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f.value}
            style={[styles.filterTab, filter === f.value && styles.filterTabActive]}
            onPress={() => setFilter(f.value)}
            activeOpacity={0.7}
          >
            <Text
              style={[styles.filterLabel, filter === f.value && styles.filterLabelActive]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isError && <ErrorBanner message={errorMessage} />}

      <FlatList
        data={tasks ?? []}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => <TaskCard task={item} filter={filter} />}
        contentContainerStyle={[
          styles.list,
          (!tasks || tasks.length === 0) && styles.listEmpty,
        ]}
        refreshing={isRefetching}
        onRefresh={refetch}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !isLoading ? <EmptyState onCreatePress={handleOpenCreate} /> : null
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleOpenCreate}
        activeOpacity={0.85}
        accessibilityLabel="Add new task"
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Task Form Modal */}
      <TaskForm
        visible={formVisible}
        onClose={handleCloseForm}
        filter={filter}
        editTask={editTask}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[5],
    paddingTop: spacing[4],
    paddingBottom: spacing[3],
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
  },
  headerSub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  logoutBtn: {
    padding: spacing[2],
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing[5],
    marginBottom: spacing[3],
    gap: spacing[2],
  },
  filterTab: {
    paddingHorizontal: spacing[4],
    paddingVertical: spacing[2],
    borderRadius: 20,
    backgroundColor: '#f1f5f9',
  },
  filterTabActive: {
    backgroundColor: colors.primary,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.muted,
  },
  filterLabelActive: {
    color: '#fff',
  },
  list: {
    paddingHorizontal: spacing[5],
    paddingBottom: 100,
  },
  listEmpty: {
    flexGrow: 1,
  },
  fab: {
    position: 'absolute',
    bottom: 32,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: radius.fab,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
    elevation: 6,
  },
});

export default TasksScreen;
