#!/bin/bash

# Port management script for multi-agent development
# Usage: ./scripts/dev-ports.sh [workspace-name]

WORKSPACE_NAME=${1:-"probly"}
FRONTEND_PORT=${2:-"4000"}
BACKEND_PORT=${3:-"4001"}

echo "🚀 Starting $WORKSPACE_NAME on ports:"
echo "   Frontend: http://localhost:$FRONTEND_PORT"
echo "   Backend:  http://localhost:$BACKEND_PORT"
echo ""

# Set environment variables for this session
export PORT=$BACKEND_PORT
export NEXT_PUBLIC_API_URL="http://localhost:$BACKEND_PORT"

# Start the development servers
yarn dev
