export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Task {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: true;
  data: { token: string; user: User };
}

export interface TasksResponse {
  success: true;
  data: Task[];
}

export interface TaskResponse {
  success: true;
  data: Task;
}

export interface DeleteResponse {
  success: true;
  data: { message: string };
}

export type TaskFilter = 'all' | 'completed' | 'pending';

export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Tasks: undefined;
};
