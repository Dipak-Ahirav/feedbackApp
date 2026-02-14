import request from 'supertest';
import app from '../app';

describe('Posts API', () => {
  it('creates a post', async () => {
    const register = await request(app).post('/api/auth/register').send({
      name: 'Poster',
      email: 'poster@example.com',
      password: 'password123',
    });

    const token = register.body.data.token;

    const res = await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'First Post',
        content: 'Hello world',
        tags: ['intro'],
      });

    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('First Post');
  });

  it('lists posts with pagination', async () => {
    const register = await request(app).post('/api/auth/register').send({
      name: 'Poster',
      email: 'list@example.com',
      password: 'password123',
    });
    const token = register.body.data.token;

    await request(app)
      .post('/api/posts')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'List Post',
        content: 'Hello world',
      });

    const res = await request(app).get('/api/posts');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.meta).toBeDefined();
  });
});