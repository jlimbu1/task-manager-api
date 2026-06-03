import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { TasksModule } from './tasks.module';

describe('Tasks API (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TasksModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/tasks', () => {
    it('should create a task with minimal fields', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/tasks')
        .send({ title: 'Test task' })
        .expect(201);

      expect(res.body).toHaveProperty('id');
      expect(res.body.title).toBe('Test task');
      expect(res.body.status).toBe('todo');
      expect(res.body.priority).toBe('medium');
    });

    it('should create a task with all fields', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/tasks')
        .send({ title: 'Full task', description: 'Desc', priority: 'high' })
        .expect(201);

      expect(res.body.title).toBe('Full task');
      expect(res.body.description).toBe('Desc');
      expect(res.body.priority).toBe('high');
    });

    it('should reject empty title', async () => {
      await request(app.getHttpServer())
        .post('/api/tasks')
        .send({ title: '' })
        .expect(400);
    });

    it('should reject invalid priority', async () => {
      await request(app.getHttpServer())
        .post('/api/tasks')
        .send({ title: 'Task', priority: 'urgent' })
        .expect(400);
    });
  });

  describe('GET /api/tasks', () => {
    it('should return an array of tasks', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/tasks')
        .expect(200);

      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body).toHaveProperty('total');
    });

    it('should filter by status', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/tasks?status=todo')
        .expect(200);

      res.body.data.forEach(t => {
        expect(t.status).toBe('todo');
      });
    });

    it('should filter by priority', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/tasks?priority=high')
        .expect(200);

      res.body.data.forEach(t => {
        expect(t.priority).toBe('high');
      });
    });
  });

  describe('PATCH /api/tasks/:id', () => {
    it('should update task status', async () => {
      const created = await request(app.getHttpServer())
        .post('/api/tasks')
        .send({ title: 'Update me' });

      const res = await request(app.getHttpServer())
        .patch('/api/tasks/' + created.body.id)
        .send({ status: 'done' })
        .expect(200);

      expect(res.body.status).toBe('done');
    });

    it('should return 404 for non-existent task', async () => {
      await request(app.getHttpServer())
        .patch('/api/tasks/99999')
        .send({ status: 'done' })
        .expect(404);
    });

    it('should reject invalid status', async () => {
      const created = await request(app.getHttpServer())
        .post('/api/tasks')
        .send({ title: 'Bad status' });

      await request(app.getHttpServer())
        .patch('/api/tasks/' + created.body.id)
        .send({ status: 'invalid' })
        .expect(400);
    });
  });
});
