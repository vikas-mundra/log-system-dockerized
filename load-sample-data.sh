#!/bin/bash

# Load sample data into the log system
# Usage: ./load-sample-data.sh

BASE_URL="http://localhost:5000"

echo "Loading sample log data..."

# Sample logs to ingest
logs=(
  '{
    "level": "error",
    "message": "Database connection timeout",
    "resourceId": "server-001",
    "traceId": "trace-001",
    "spanId": "span-001",
    "commit": "abc123",
    "metadata": {"environment": "production", "service": "api"}
  }'
  '{
    "level": "warn", 
    "message": "High CPU usage detected: 92%",
    "resourceId": "server-002",
    "traceId": "trace-002",
    "spanId": "span-002",
    "commit": "def456",
    "metadata": {"environment": "production", "cpu_usage": "92%"}
  }'
  '{
    "level": "info",
    "message": "User login successful",
    "resourceId": "server-003",
    "traceId": "trace-003", 
    "spanId": "span-003",
    "commit": "ghi789",
    "metadata": {"environment": "production", "user_id": "12345"}
  }'
  '{
    "level": "debug",
    "message": "Cache miss for session data",
    "resourceId": "server-004",
    "traceId": "trace-004",
    "spanId": "span-004",
    "commit": "jkl012",
    "metadata": {"environment": "staging", "cache_key": "session_12345"}
  }'
  '{
    "level": "error",
    "message": "Payment gateway unavailable",
    "resourceId": "server-005",
    "traceId": "trace-005",
    "spanId": "span-005", 
    "commit": "mno345",
    "metadata": {"environment": "production", "gateway": "stripe"}
  }'
)

# Function to ingest a log
ingest_log() {
  local log_data="$1"
  echo "Ingesting: $(echo "$log_data" | jq -r '.message')"
  
  curl -s -X POST "$BASE_URL/ingest" \
    -H "Content-Type: application/json" \
    -d "$log_data" | jq '.'
}

# Check if backend is running
echo "Checking if backend is running..."
if ! curl -s "$BASE_URL/health" > /dev/null; then
  echo "Error: Backend is not running on $BASE_URL"
  echo "Please start the application with: docker-compose up -d"
  exit 1
fi

echo "Backend is running. Loading sample data..."

# Ingest all sample logs
for log in "${logs[@]}"; do
  ingest_log "$log"
  sleep 1
done

echo ""
echo "Sample data loaded successfully!"
echo "Check the logs at: http://localhost:3000"
echo "API stats at: $BASE_URL/stats"
