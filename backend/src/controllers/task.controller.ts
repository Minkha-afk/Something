import { Response } from 'express';
import Task from '../models/task.model';
import { AuthRequest } from '../types/index';
import {
  createTaskSchema,
  updateTaskSchema,
} from '../middleware/validate.middleware';

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const filter = req.query['filter'] as string | undefined;

    const query: Record<string, unknown> = { userId };
    if (filter === 'completed') query['completed'] = true;
    if (filter === 'pending') query['completed'] = false;

    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.errors[0]?.message ?? 'Validation failed';
      res.status(400).json({ success: false, message });
      return;
    }

    const { title, description } = parsed.data;
    const userId = req.user!.id;

    const task = await Task.create({ userId, title, description });
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.errors[0]?.message ?? 'Validation failed';
      res.status(400).json({ success: false, message });
      return;
    }

    const userId = req.user!.id;
    const taskId = req.params['id'];

    const task = await Task.findById(taskId);
    if (!task) {
      res.status(404).json({ success: false, message: 'Task not found' });
      return;
    }

    if (task.userId.toString() !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    const updated = await Task.findByIdAndUpdate(taskId, parsed.data, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!.id;
    const taskId = req.params['id'];

    const task = await Task.findById(taskId);
    if (!task) {
      res.status(404).json({ success: false, message: 'Task not found' });
      return;
    }

    if (task.userId.toString() !== userId) {
      res.status(403).json({ success: false, message: 'Not authorized' });
      return;
    }

    await task.deleteOne();
    res.status(200).json({ success: true, data: { message: 'Task deleted' } });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
};
