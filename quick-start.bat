@echo off
echo ========================================
echo   Log Ingestion and Querying System
echo ========================================
echo.

echo This script will help you get started with the Log System.
echo.

echo 1. Building and starting the application...
docker-compose up --build -d

if %errorlevel% neq 0 (
    echo Error: Failed to start the application
    echo Please ensure Docker is running and try again
    pause
    exit /b 1
)

echo.
echo 2. Waiting for services to be ready...
timeout /t 10 >nul

echo.
echo 3. Checking service health...
curl -s http://localhost:5000/health >nul 2>&1
if %errorlevel% neq 0 (
    echo Warning: Backend service may not be ready yet
    echo You can check the logs with: docker-compose logs backend
) else (
    echo Backend service is healthy!
)

echo.
echo 4. Loading sample data...
call load-sample-data.bat

echo.
echo ========================================
echo   🎉 Setup Complete!
echo ========================================
echo.
echo Your Log System is now running:
echo.
echo 📱 Frontend (Web UI): http://localhost:3000
echo 🔧 Backend API:      http://localhost:5000
echo 💡 Health Check:     http://localhost:5000/health
echo 📊 API Stats:        http://localhost:5000/stats
echo.
echo Useful commands:
echo   docker-compose logs          - View all logs
echo   docker-compose logs backend  - View backend logs only
echo   docker-compose logs frontend - View frontend logs only
echo   docker-compose down          - Stop the application
echo   docker-compose restart       - Restart services
echo.
echo Press any key to open the web interface...
pause >nul

start http://localhost:3000

echo.
echo Happy logging! 🚀
