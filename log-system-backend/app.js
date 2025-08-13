const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;
const LOGS_FILE = path.join(__dirname, 'logs.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Helper function to read logs
async function readLogs() {
  try {
    const data = await fs.readFile(LOGS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

// Helper function to write logs
async function writeLogs(logs) {
  await fs.writeFile(LOGS_FILE, JSON.stringify(logs, null, 2));
}

// Health check endpoint (useful for Docker health checks)
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// POST /logs - Ingest log data (exact specification from requirements)
app.post('/logs', async (req, res) => {
  try {
    const { level, message, resourceId, timestamp, traceId, spanId, commit, metadata } = req.body;

    // Validate required fields according to schema
    if (!level || !message || !resourceId || !timestamp || !traceId || !spanId || !commit || !metadata) {
      return res.status(400).json({
        error: 'Missing required fields. All fields (level, message, resourceId, timestamp, traceId, spanId, commit, metadata) are required'
      });
    }

    // Validate level enum
    if (!['error', 'warn', 'info', 'debug'].includes(level)) {
      return res.status(400).json({
        error: 'Invalid level. Must be one of: error, warn, info, debug'
      });
    }

    // Validate timestamp format (ISO 8601)
    const timestampDate = new Date(timestamp);
    if (isNaN(timestampDate.getTime())) {
      return res.status(400).json({
        error: 'Invalid timestamp format. Must be ISO 8601 format'
      });
    }

    // Create log entry (store exactly as received, no additional fields)
    const logEntry = {
      level,
      message,
      resourceId,
      timestamp,
      traceId,
      spanId,
      commit,
      metadata
    };

    // Read existing logs
    const logs = await readLogs();
    
    // Add new log entry
    logs.push(logEntry);
    
    // Write back to file
    await writeLogs(logs);

    // Return the created log entry
    res.status(201).json(logEntry);
  } catch (error) {
    console.error('Error ingesting log:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// GET /logs - Query logs with filters (exact specification from requirements)
app.get('/logs', async (req, res) => {
  try {
    const {
      level,
      message,
      resourceId,
      timestamp_start,
      timestamp_end,
      traceId,
      spanId,
      commit
    } = req.query;

    let logs = await readLogs();

    // Apply filters using AND logic (all filters must match)
    if (level) {
      logs = logs.filter(log => log.level === level);
    }

    if (message) {
      // Case-insensitive full-text search in message field
      logs = logs.filter(log => 
        log.message.toLowerCase().includes(message.toLowerCase())
      );
    }

    if (resourceId) {
      logs = logs.filter(log => log.resourceId === resourceId);
    }

    if (traceId) {
      logs = logs.filter(log => log.traceId === traceId);
    }

    if (spanId) {
      logs = logs.filter(log => log.spanId === spanId);
    }

    if (commit) {
      logs = logs.filter(log => log.commit === commit);
    }

    // Time range filtering
    if (timestamp_start) {
      logs = logs.filter(log => new Date(log.timestamp) >= new Date(timestamp_start));
    }

    if (timestamp_end) {
      logs = logs.filter(log => new Date(log.timestamp) <= new Date(timestamp_end));
    }

    // Sort by timestamp in reverse chronological order (most recent first)
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Return logs array (no pagination in specification)
    res.json(logs);
  } catch (error) {
    console.error('Error querying logs:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal Server Error' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Log System Backend running on port ${PORT}`);
  console.log(`API available at: http://localhost:${PORT}`);
});

// Export app for testing
module.exports = app;
