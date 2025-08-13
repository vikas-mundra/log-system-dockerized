const request = require('supertest');
const fs = require('fs').promises;
const path = require('path');

// Import the app (you'll need to modify app.js to export the app)
const app = require('./app');

const LOGS_FILE = path.join(__dirname, 'logs.json');

describe('Log System API', () => {
  beforeEach(async () => {
    // Clear logs before each test
    await fs.writeFile(LOGS_FILE, '[]');
  });

  afterAll(async () => {
    // Clean up after tests
    await fs.writeFile(LOGS_FILE, '[]');
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
    });
  });

  describe('POST /ingest', () => {
    it('should ingest a valid log', async () => {
      const logData = {
        level: 'error',
        message: 'Test error message',
        resourceId: 'test-server-001'
      };

      const response = await request(app)
        .post('/ingest')
        .send(logData)
        .expect(201);

      expect(response.body).toHaveProperty('message', 'Log ingested successfully');
      expect(response.body).toHaveProperty('logId');
    });

    it('should reject log without required fields', async () => {
      const logData = {
        message: 'Test message'
        // Missing level and resourceId
      };

      const response = await request(app)
        .post('/ingest')
        .send(logData)
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });

    it('should add timestamp if not provided', async () => {
      const logData = {
        level: 'info',
        message: 'Test message',
        resourceId: 'test-server'
      };

      await request(app)
        .post('/ingest')
        .send(logData)
        .expect(201);

      // Verify log was stored with timestamp
      const logs = JSON.parse(await fs.readFile(LOGS_FILE, 'utf8'));
      expect(logs).toHaveLength(1);
      expect(logs[0]).toHaveProperty('timestamp');
    });
  });

  describe('GET /logs', () => {
    beforeEach(async () => {
      // Add some test logs
      const testLogs = [
        {
          id: '1',
          level: 'error',
          message: 'Error message',
          resourceId: 'server-001',
          timestamp: '2023-09-15T10:00:00Z',
          ingested_at: '2023-09-15T10:00:01Z'
        },
        {
          id: '2',
          level: 'info',
          message: 'Info message',
          resourceId: 'server-002',
          timestamp: '2023-09-15T10:01:00Z',
          ingested_at: '2023-09-15T10:01:01Z'
        }
      ];
      await fs.writeFile(LOGS_FILE, JSON.stringify(testLogs));
    });

    it('should return all logs', async () => {
      const response = await request(app)
        .get('/logs')
        .expect(200);

      expect(response.body).toHaveProperty('logs');
      expect(response.body.logs).toHaveLength(2);
      expect(response.body).toHaveProperty('total', 2);
    });

    it('should filter logs by level', async () => {
      const response = await request(app)
        .get('/logs?level=error')
        .expect(200);

      expect(response.body.logs).toHaveLength(1);
      expect(response.body.logs[0].level).toBe('error');
    });

    it('should search in messages', async () => {
      const response = await request(app)
        .get('/logs?message=Error')
        .expect(200);

      expect(response.body.logs).toHaveLength(1);
      expect(response.body.logs[0].message).toContain('Error');
    });

    it('should paginate results', async () => {
      const response = await request(app)
        .get('/logs?limit=1&offset=0')
        .expect(200);

      expect(response.body.logs).toHaveLength(1);
      expect(response.body.limit).toBe(1);
      expect(response.body.offset).toBe(0);
      expect(response.body.hasMore).toBe(true);
    });
  });

  describe('GET /stats', () => {
    beforeEach(async () => {
      const testLogs = [
        {
          id: '1',
          level: 'error',
          resourceId: 'server-001',
          timestamp: new Date().toISOString()
        },
        {
          id: '2',
          level: 'error',
          resourceId: 'server-002',
          timestamp: new Date().toISOString()
        },
        {
          id: '3',
          level: 'info',
          resourceId: 'server-001',
          timestamp: new Date().toISOString()
        }
      ];
      await fs.writeFile(LOGS_FILE, JSON.stringify(testLogs));
    });

    it('should return log statistics', async () => {
      const response = await request(app)
        .get('/stats')
        .expect(200);

      expect(response.body).toHaveProperty('total', 3);
      expect(response.body).toHaveProperty('levels');
      expect(response.body.levels).toHaveProperty('error', 2);
      expect(response.body.levels).toHaveProperty('info', 1);
      expect(response.body).toHaveProperty('resources');
      expect(response.body.resources).toHaveProperty('server-001', 2);
      expect(response.body.resources).toHaveProperty('server-002', 1);
    });
  });

  describe('DELETE /logs', () => {
    it('should clear all logs', async () => {
      // Add some logs first
      const testLogs = [{ id: '1', level: 'info', message: 'test' }];
      await fs.writeFile(LOGS_FILE, JSON.stringify(testLogs));

      const response = await request(app)
        .delete('/logs')
        .expect(200);

      expect(response.body).toHaveProperty('message', 'All logs cleared');

      // Verify logs are cleared
      const logs = JSON.parse(await fs.readFile(LOGS_FILE, 'utf8'));
      expect(logs).toHaveLength(0);
    });
  });
});
