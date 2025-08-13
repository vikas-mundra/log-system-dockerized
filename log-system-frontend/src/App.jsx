import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { format, parseISO } from 'date-fns';
import './App.css';

const API_BASE = 'http://localhost:5000';

const App = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Filter states
  const [filters, setFilters] = useState({
    level: '',
    message: '',
    resourceId: '',
    timestamp_start: '',
    timestamp_end: '',
    traceId: '',
    spanId: '',
    commit: ''
  });

  // New log form state
  const [newLog, setNewLog] = useState({
    level: '',
    message: '',
    resourceId: '',
    timestamp: '',
    traceId: '',
    spanId: '',
    commit: '',
    metadata: '{}'
  });

  // Load logs with current filters
  const loadLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          params.append(key, value);
        }
      });

      const response = await axios.get(`${API_BASE}/logs?${params}`);
      setLogs(response.data);
    } catch (err) {
      setError(`Error loading logs: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Load logs on component mount and when filters change
  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Handle new log form changes
  const handleNewLogChange = (key, value) => {
    setNewLog(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Submit new log
  const handleSubmitLog = async (e) => {
    e.preventDefault();
    
    if (!newLog.level || !newLog.message || !newLog.resourceId || !newLog.timestamp || !newLog.traceId || !newLog.spanId || !newLog.commit) {
      setError('All fields except metadata are required');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const logData = {
        ...newLog,
        timestamp: new Date(newLog.timestamp).toISOString(),
        metadata: newLog.metadata ? JSON.parse(newLog.metadata) : {}
      };

      await axios.post(`${API_BASE}/logs`, logData);
      
      setSuccess('Log ingested successfully!');
      setNewLog({
        level: '',
        message: '',
        resourceId: '',
        timestamp: '',
        traceId: '',
        spanId: '',
        commit: '',
        metadata: '{}'
      });
      
      // Reload logs
      loadLogs();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(`Error ingesting log: ${err.response?.data?.error || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({
      level: '',
      message: '',
      resourceId: '',
      timestamp_start: '',
      timestamp_end: '',
      traceId: '',
      spanId: '',
      commit: ''
    });
  };

  // Format timestamp for display
  const formatTimestamp = (timestamp) => {
    try {
      return format(parseISO(timestamp), 'yyyy-MM-dd HH:mm:ss');
    } catch {
      return timestamp;
    }
  };

  // Get log level class for styling
  const getLogLevelClass = (level) => {
    const baseClass = 'log-level';
    switch (level) {
      case 'error': return `${baseClass} error`;
      case 'warn': return `${baseClass} warn`;
      case 'info': return `${baseClass} info`;
      case 'debug': return `${baseClass} debug`;
      default: return baseClass;
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <div className="header">
        <h1>Log Ingestion and Querying System</h1>
        <p>Real-time log management and analysis</p>
      </div>

      {/* Error/Success Messages */}
      {error && <div className="error">{error}</div>}
      {success && <div className="success">{success}</div>}

      {/* Log Ingestion Form */}
      <div className="controls">
        <div className="control-section">
          <h3>Ingest New Log</h3>
          <form onSubmit={handleSubmitLog}>
            <div className="form-grid">
              <div className="form-group">
                <label>Level *</label>
                <select 
                  value={newLog.level} 
                  onChange={(e) => handleNewLogChange('level', e.target.value)}
                  required
                >
                  <option value="">Select Level</option>
                  <option value="error">Error</option>
                  <option value="warn">Warning</option>
                  <option value="info">Info</option>
                  <option value="debug">Debug</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Resource ID *</label>
                <input 
                  type="text"
                  value={newLog.resourceId}
                  onChange={(e) => handleNewLogChange('resourceId', e.target.value)}
                  placeholder="server-1234"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Timestamp *</label>
                <input 
                  type="datetime-local"
                  value={newLog.timestamp}
                  onChange={(e) => handleNewLogChange('timestamp', e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Trace ID *</label>
                <input 
                  type="text"
                  value={newLog.traceId}
                  onChange={(e) => handleNewLogChange('traceId', e.target.value)}
                  placeholder="abc-xyz-123"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Span ID *</label>
                <input 
                  type="text"
                  value={newLog.spanId}
                  onChange={(e) => handleNewLogChange('spanId', e.target.value)}
                  placeholder="span-456"
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Commit *</label>
                <input 
                  type="text"
                  value={newLog.commit}
                  onChange={(e) => handleNewLogChange('commit', e.target.value)}
                  placeholder="5e5342f"
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Message *</label>
              <textarea 
                value={newLog.message}
                onChange={(e) => handleNewLogChange('message', e.target.value)}
                placeholder="Log message..."
                required
              />
            </div>
            
            <div className="form-group">
              <label>Metadata (JSON)</label>
              <textarea 
                value={newLog.metadata}
                onChange={(e) => handleNewLogChange('metadata', e.target.value)}
                placeholder='{"key": "value"}'
              />
            </div>
            
            <button type="submit" disabled={loading}>
              {loading ? 'Ingesting...' : 'Ingest Log'}
            </button>
          </form>
        </div>

        {/* Filter Bar */}
        <div className="control-section">
          <h3>Filter Logs</h3>
          <div className="form-grid">
            <div className="form-group">
              <label>Level</label>
              <select 
                value={filters.level}
                onChange={(e) => handleFilterChange('level', e.target.value)}
              >
                <option value="">All Levels</option>
                <option value="error">Error</option>
                <option value="warn">Warning</option>
                <option value="info">Info</option>
                <option value="debug">Debug</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Message Search</label>
              <input 
                type="text"
                value={filters.message}
                onChange={(e) => handleFilterChange('message', e.target.value)}
                placeholder="Search in messages..."
              />
            </div>
            
            <div className="form-group">
              <label>Resource ID</label>
              <input 
                type="text"
                value={filters.resourceId}
                onChange={(e) => handleFilterChange('resourceId', e.target.value)}
                placeholder="Filter by resource ID"
              />
            </div>
            
            <div className="form-group">
              <label>Trace ID</label>
              <input 
                type="text"
                value={filters.traceId}
                onChange={(e) => handleFilterChange('traceId', e.target.value)}
                placeholder="Filter by trace ID"
              />
            </div>
            
            <div className="form-group">
              <label>Span ID</label>
              <input 
                type="text"
                value={filters.spanId}
                onChange={(e) => handleFilterChange('spanId', e.target.value)}
                placeholder="Filter by span ID"
              />
            </div>
            
            <div className="form-group">
              <label>Commit</label>
              <input 
                type="text"
                value={filters.commit}
                onChange={(e) => handleFilterChange('commit', e.target.value)}
                placeholder="Filter by commit"
              />
            </div>
            
            <div className="form-group">
              <label>Start Time</label>
              <input 
                type="datetime-local"
                value={filters.timestamp_start}
                onChange={(e) => handleFilterChange('timestamp_start', e.target.value)}
              />
            </div>
            
            <div className="form-group">
              <label>End Time</label>
              <input 
                type="datetime-local"
                value={filters.timestamp_end}
                onChange={(e) => handleFilterChange('timestamp_end', e.target.value)}
              />
            </div>
          </div>
          
          <div className="button-group">
            <button onClick={loadLogs} disabled={loading}>
              {loading ? 'Loading...' : 'Apply Filters'}
            </button>
            <button onClick={clearFilters}>Clear Filters</button>
          </div>
        </div>
      </div>

      {/* Log Results View */}
      <div className="logs-container">
        <div className="logs-header">
          <h3>Logs ({logs.length} entries)</h3>
          <button onClick={loadLogs} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {loading && logs.length === 0 ? (
          <div className="loading">Loading logs...</div>
        ) : logs.length === 0 ? (
          <div className="loading">No logs found. Try adjusting your filters or ingest some logs.</div>
        ) : (
          <div className="logs-list">
            {logs.map((log, index) => (
              <div key={log.timestamp + index} className="log-entry">
                <div className="log-header">
                  <span className={getLogLevelClass(log.level)}>{log.level}</span>
                  <span className="log-timestamp">{formatTimestamp(log.timestamp)}</span>
                </div>
                <div className="log-message">{log.message}</div>
                <div className="log-details">
                  <div className="log-detail">
                    <strong>Resource:</strong> {log.resourceId}
                  </div>
                  <div className="log-detail">
                    <strong>Trace:</strong> {log.traceId}
                  </div>
                  <div className="log-detail">
                    <strong>Span:</strong> {log.spanId}
                  </div>
                  <div className="log-detail">
                    <strong>Commit:</strong> {log.commit}
                  </div>
                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                    <div className="log-detail">
                      <strong>Metadata:</strong> {JSON.stringify(log.metadata)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
