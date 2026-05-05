import apiClient from './client';
import { TasksResponse, TaskResponse, DeleteResponse, TaskFilter } from '../types';

export interface CreateTaskPayload {
  title: string;
  description?: string;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  completed?: boolean;
}

export const fetchTasks = async (filter: TaskFilter): Promise<TasksResponse> => {
  const params = filter !== 'all' ? { filter } : {};
  const { data } = await apiClient.get<TasksResponse>('/tasks', { params });
  return data;
};

export const createTaskRequest = async (
  payload: CreateTaskPayload
): Promise<TaskResponse> => {
  const { data } = await apiClient.post<TaskResponse>('/tasks', payload);
  return data;
};

export const updateTaskRequest = async (
  id: string,
  payload: UpdateTaskPayload
): Promise<TaskResponse> => {
  const { data } = await apiClient.patch<TaskResponse>(`/tasks/${id}`, payload);
  return data;
};

export const deleteTaskRequest = async (id: string): Promise<DeleteResponse> => {
  const { data } = await apiClient.delete<DeleteResponse>(`/tasks/${id}`);
  return data;
};
