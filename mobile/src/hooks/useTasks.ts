import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryKey,
} from '@tanstack/react-query';
import {
  fetchTasks,
  createTaskRequest,
  updateTaskRequest,
  deleteTaskRequest,
  CreateTaskPayload,
  UpdateTaskPayload,
} from '../api/task.api';
import { Task, TaskFilter } from '../types';

const TASKS_KEY = (filter: TaskFilter): QueryKey => ['tasks', filter];

export const useTasks = (filter: TaskFilter = 'all') => {
  return useQuery({
    queryKey: TASKS_KEY(filter),
    queryFn: () => fetchTasks(filter),
    select: (res) => res.data,
    staleTime: 1000 * 60,
    retry: 1,
  });
};

export const useCreateTask = (filter: TaskFilter = 'all') => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTaskRequest(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY(filter) });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useUpdateTask = (filter: TaskFilter = 'all') => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) =>
      updateTaskRequest(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: TASKS_KEY(filter) });
      const snapshot = queryClient.getQueryData<{ data: Task[] }>(TASKS_KEY(filter));
      queryClient.setQueryData<{ data: Task[] }>(TASKS_KEY(filter), (old) => {
        if (!old) return old;
        return {
          ...old,
          data: old.data.map((t) => (t._id === id ? { ...t, ...payload } : t)),
        };
      });
      return { snapshot };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.snapshot) {
        queryClient.setQueryData(TASKS_KEY(filter), ctx.snapshot);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY(filter) });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};

export const useDeleteTask = (filter: TaskFilter = 'all') => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTaskRequest(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY(filter) });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
};
