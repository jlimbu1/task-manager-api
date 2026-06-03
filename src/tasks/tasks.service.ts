import { Injectable, NotFoundException } from '@nestjs/common';
import { Task } from './interfaces/task.interface';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskStatusDto } from './dto/update-task-status.dto';

@Injectable()
export class TasksService {
  private tasks: Task[] = [];
  private nextId = 1;

  create(dto: CreateTaskDto): Task {
    const task: Task = {
      id: this.nextId++,
      title: dto.title,
      description: dto.description ?? '',
      priority: (dto.priority as Task['priority']) || 'medium',
      status: 'todo',
      createdAt: new Date().toISOString(),
    };
    this.tasks.push(task);
    return task;
  }

  findAll(status?: string, priority?: string): { data: Task[]; total: number } {
    let filtered = [...this.tasks];
    if (status) filtered = filtered.filter(t => t.status === status);
    if (priority) filtered = filtered.filter(t => t.priority === priority);
    return { data: filtered, total: filtered.length };
  }

  updateStatus(id: number, dto: UpdateTaskStatusDto): Task {
    const task = this.tasks.find(t => t.id === id);
    if (!task) throw new NotFoundException(`Task with id ${id} not found`);
    task.status = dto.status as Task['status'];
    return task;
  }
}
