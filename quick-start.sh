#!/bin/bash

echo "========================================"
echo "   Log Ingestion and Querying System"
echo "========================================"
echo

echo "This script will help you get started with the Log System."
echo

echo "1. Building and starting the application..."
docker-compose up --build -d

if [ $? -ne 0 ]; then
    echo "Error: Failed to start the application"
    echo "Please ensure Docker is running and try again"
    exit 1
fi

echo
echo "2. Waiting for services to be ready..."
sleep 10

echo
echo "3. Checking service health..."
if curl -s http://localhost:5000/health > /dev/null; then
    echo "Backend service is healthy!"
else
    echo "Warning: Backend service may not be ready yet"
    echo "You can check the logs with: docker-compose logs backend"
fi

echo
echo "4. Loading sample data..."
if command -v jq > /dev/null; then
    ./load-sample-data.sh
else
    echo "jq not found. Installing sample data manually..."
    curl -s -X POST http://localhost:5000/ingest \
      -H "Content-Type: application/json" \
      -d '{"level":"error","message":"Database connection timeout","resourceId":"server-001","traceId":"trace-001"}' > /dev/null
    
    curl -s -X POST http://localhost:5000/ingest \
      -H "Content-Type: application/json" \
      -d '{"level":"warn","message":"High CPU usage detected","resourceId":"server-002","traceId":"trace-002"}' > /dev/null
    
    echo "Sample data loaded (basic version - install jq for full sample data)"
fi

echo
echo "========================================"
echo "   🎉 Setup Complete!"
echo "========================================"
echo
echo "Your Log System is now running:"
echo
echo "📱 Frontend (Web UI): http://localhost:3000"
echo "🔧 Backend API:      http://localhost:5000"
echo "💡 Health Check:     http://localhost:5000/health"
echo "📊 API Stats:        http://localhost:5000/stats"
echo
echo "Useful commands:"
echo "  docker-compose logs          - View all logs"
echo "  docker-compose logs backend  - View backend logs only"
echo "  docker-compose logs frontend - View frontend logs only"
echo "  docker-compose down          - Stop the application"
echo "  docker-compose restart       - Restart services"
echo
echo "Opening web interface..."

# Try to open browser based on OS
if command -v xdg-open > /dev/null; then
    xdg-open http://localhost:3000
elif command -v open > /dev/null; then
    open http://localhost:3000
else
    echo "Please open http://localhost:3000 in your browser"
fi

echo
echo "Happy logging! 🚀"
