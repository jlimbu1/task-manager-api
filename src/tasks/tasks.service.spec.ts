import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { NotFoundException } from '@nestjs/common';

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TasksService],
    }).compile();

    service = module.get<TasksService>(TasksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a task with minimal fields', () => {
      const task = service.create({ title: 'Test' });
      expect(task.id).toBeDefined();
      expect(task.title).toBe('Test');
      expect(task.description).toBe('');
      expect(task.priority).toBe('medium');
      expect(task.status).toBe('todo');
      expect(task.createdAt).toBeDefined();
    });

    it('should auto-increment id', () => {
      const t1 = service.create({ title: 'A' });
      const t2 = service.create({ title: 'B' });
      expect(t2.id).toBe(t1.id + 1);
    });
  });

  describe('findAll', () => {
    it('should return all tasks', () => {
      service.create({ title: 'A' });
      service.create({ title: 'B' });
      const result = service.findAll();
      expect(result.data.length).toBe(2);
      expect(result.total).toBe(2);
    });

    it('should return empty array when no tasks', () => {
      const result = service.findAll();
      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });

    it('should filter by status', () => {
      const t = service.create({ title: 'A' });
      service.updateStatus(t.id, { status: 'done' });
      service.create({ title: 'B' });

      const result = service.findAll('done');
      expect(result.data.length).toBe(1);
      expect(result.data[0].status).toBe('done');
    });

    it('should filter by priority', () => {
      service.create({ title: 'A', priority: 'high' });
      service.create({ title: 'B', priority: 'low' });

      const result = service.findAll(undefined, 'high');
      expect(result.data.length).toBe(1);
      expect(result.data[0].priority).toBe('high');
    });

    it('should combine status and priority filters', () => {
      const t = service.create({ title: 'A', priority: 'high' });
      service.updateStatus(t.id, { status: 'done' });
      service.create({ title: 'B', priority: 'high' });

      const result = service.findAll('done', 'high');
      expect(result.data.length).toBe(1);
    });
  });

  describe('updateStatus', () => {
    it('should update task status', () => {
      const t = service.create({ title: 'A' });
      const updated = service.updateStatus(t.id, { status: 'done' });
      expect(updated.status).toBe('done');
    });

    it('should throw NotFoundException for non-existent task', () => {
      expect(() => service.updateStatus(999, { status: 'done' }))
        .toThrow(NotFoundException);
    });
  });
});
