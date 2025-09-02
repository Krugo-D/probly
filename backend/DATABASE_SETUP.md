# Database Setup Guide

## Overview
This guide covers setting up the PostgreSQL database for the universal prediction market index with comprehensive logging.

## Prerequisites
- PostgreSQL 12+ installed
- Node.js 20+ installed
- Yarn package manager

## Database Setup

### 1. Install PostgreSQL
```bash
# macOS (using Homebrew)
brew install postgresql
brew services start postgresql

# Ubuntu/Debian
sudo apt-get install postgresql postgresql-contrib
sudo systemctl start postgresql
```

### 2. Create Database
```bash
# Connect to PostgreSQL
psql postgres

# Create database and user
CREATE DATABASE probly;
CREATE USER probly_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE probly TO probly_user;
\q
```

### 3. Environment Configuration
Create a `.env` file in the `backend/` directory:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=probly_user
DB_PASSWORD=your_password
DB_NAME=probly

# Node Environment
NODE_ENV=development

# API Configuration
PORT=4001
```

### 4. Initialize Database Schema
```bash
# Connect to the probly database
psql -d probly -U probly_user

# Run the schema file
\i src/database/schema.sql
```

## Logging Configuration

### Database Logging Levels
The application uses comprehensive logging with the following levels:

- **🔄 INFO**: Operation start/completion
- **✅ SUCCESS**: Successful operations
- **❌ ERROR**: Failed operations with stack traces
- **⚠️ WARN**: Non-critical issues
- **📊 DEBUG**: Detailed operation information
- **⏳ DEBUG**: Rate limiting and timing information

### Log Locations
- **Console**: All logs are output to console during development
- **Database**: SQL queries are logged when `NODE_ENV=development`
- **File**: Production logs should be configured separately

### Key Log Messages to Monitor

#### Startup
```
🔄 Starting universal market fetch from all platforms
📊 Fetching markets from Polymarket...
✅ Polymarket: 150 markets fetched
📈 Universal Market Fetch Summary:
⏱️  Total duration: 5000ms
📊 Total markets fetched: 150
```

#### Database Operations
```
🔄 Testing crawler orchestrator...
✅ Universal index test successful: 150 markets fetched
📊 Universal Market Statistics:
📈 Total markets: 150
🏢 By platform: { polymarket: 150 }
📋 By status: { active: 120, resolved: 20, closed: 10 }
```

#### Error Handling
```
❌ Polymarket fetch failed: Request timeout
⚠️ Historical data not available for polymarket via API
📊 Market status summary for polymarket: { active: 0, error: 'Request timeout' }
```

## Testing the Setup

### 1. Start the Backend
```bash
cd backend
yarn start:dev
```

### 2. Test Database Connection
```bash
# Test the universal index endpoint
curl http://localhost:4001/markets/universal/test
```

Expected response:
```json
{
  "success": true,
  "message": "Universal market index test completed",
  "marketsCount": 150,
  "platforms": {
    "polymarket": 150
  },
  "sampleMarkets": [...]
}
```

### 3. Test Search Functionality
```bash
# Search for Bitcoin markets
curl http://localhost:4001/markets/universal/search/bitcoin
```

Expected response:
```json
{
  "success": true,
  "query": "bitcoin",
  "resultsCount": 5,
  "results": [...]
}
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:5432
```
**Solution**: Ensure PostgreSQL is running and credentials are correct

#### 2. Schema Not Found
```
Error: relation "markets" does not exist
```
**Solution**: Run the schema.sql file to create tables

#### 3. Permission Denied
```
Error: permission denied for table markets
```
**Solution**: Grant proper permissions to the database user

#### 4. TypeORM Synchronization Issues
```
Error: Cannot find module 'pg'
```
**Solution**: Run `yarn install` to install dependencies

### Log Analysis

#### Check for Successful Startup
Look for these log messages:
```
✅ Nest application successfully started
✅ Database connection established
✅ Universal market index initialized
```

#### Check for Data Fetching
Look for these log messages:
```
🔄 Starting universal market fetch from all platforms
📊 Fetching markets from Polymarket...
✅ Polymarket: [X] markets fetched
```

#### Check for Errors
Look for these log messages:
```
❌ Failed to fetch markets from [platform]
❌ Database connection failed
⚠️ Rate limiting applied
```

## Performance Monitoring

### Database Performance
- Monitor query execution times in logs
- Watch for slow queries (>1000ms)
- Check connection pool usage

### API Performance
- Monitor response times for `/markets/universal/test`
- Watch for timeout errors
- Check rate limiting effectiveness

### Memory Usage
- Monitor for memory leaks in crawler services
- Watch for large result sets
- Check for proper cleanup of resources

## Next Steps

1. **Implement Other Platform Crawlers**: Add Kalshi, Manifold, and Zephyr crawlers
2. **Add Historical Data**: Implement historical data fetching for performance tracking
3. **Add Search Indexing**: Implement full-text search and fuzzy matching
4. **Add Performance Tracking**: Implement CAPS scoring algorithm
5. **Add Real-time Updates**: Implement WebSocket connections for live data

## Support

For issues with database setup or logging, check:
1. PostgreSQL logs: `tail -f /var/log/postgresql/postgresql-*.log`
2. Application logs: Console output during development
3. Database connection: `psql -d probly -U probly_user -c "SELECT version();"`
