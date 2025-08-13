@echo off
setlocal enabledelayedexpansion

echo Loading sample log data...

set BASE_URL=http://localhost:5000

:: Check if backend is running
echo Checking if backend is running...
curl -s %BASE_URL%/health >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Backend is not running on %BASE_URL%
    echo Please start the application with: docker-compose up -d
    exit /b 1
)

echo Backend is running. Loading sample data...

:: Sample log 1
echo Ingesting: Database connection timeout
curl -s -X POST %BASE_URL%/logs ^
  -H "Content-Type: application/json" ^
  -d "{\"level\":\"error\",\"message\":\"Database connection timeout\",\"resourceId\":\"server-001\",\"timestamp\":\"2023-09-15T08:00:00Z\",\"traceId\":\"trace-001\",\"spanId\":\"span-001\",\"commit\":\"abc123\",\"metadata\":{\"environment\":\"production\",\"service\":\"api\"}}"

timeout /t 1 >nul

:: Sample log 2  
echo Ingesting: High CPU usage detected
curl -s -X POST %BASE_URL%/logs ^
  -H "Content-Type: application/json" ^
  -d "{\"level\":\"warn\",\"message\":\"High CPU usage detected: 92%%\",\"resourceId\":\"server-002\",\"timestamp\":\"2023-09-15T08:05:00Z\",\"traceId\":\"trace-002\",\"spanId\":\"span-002\",\"commit\":\"def456\",\"metadata\":{\"environment\":\"production\",\"cpu_usage\":\"92%%\"}}"

timeout /t 1 >nul

:: Sample log 3
echo Ingesting: User login successful
curl -s -X POST %BASE_URL%/logs ^
  -H "Content-Type: application/json" ^
  -d "{\"level\":\"info\",\"message\":\"User login successful\",\"resourceId\":\"server-003\",\"timestamp\":\"2023-09-15T08:10:00Z\",\"traceId\":\"trace-003\",\"spanId\":\"span-003\",\"commit\":\"ghi789\",\"metadata\":{\"environment\":\"production\",\"user_id\":\"12345\"}}"

timeout /t 1 >nul

:: Sample log 4
echo Ingesting: Cache miss for session data
curl -s -X POST %BASE_URL%/logs ^
  -H "Content-Type: application/json" ^
  -d "{\"level\":\"debug\",\"message\":\"Cache miss for session data\",\"resourceId\":\"server-004\",\"timestamp\":\"2023-09-15T08:15:00Z\",\"traceId\":\"trace-004\",\"spanId\":\"span-004\",\"commit\":\"jkl012\",\"metadata\":{\"environment\":\"staging\",\"cache_key\":\"session_12345\"}}"

timeout /t 1 >nul

:: Sample log 5
echo Ingesting: Payment gateway unavailable
curl -s -X POST %BASE_URL%/logs ^
  -H "Content-Type: application/json" ^
  -d "{\"level\":\"error\",\"message\":\"Payment gateway unavailable\",\"resourceId\":\"server-005\",\"timestamp\":\"2023-09-15T08:20:00Z\",\"traceId\":\"trace-005\",\"spanId\":\"span-005\",\"commit\":\"mno345\",\"metadata\":{\"environment\":\"production\",\"gateway\":\"stripe\"}}"

echo.
echo Sample data loaded successfully!
echo Check the logs at: http://localhost:3000
echo API endpoint: %BASE_URL%/logs

pause
