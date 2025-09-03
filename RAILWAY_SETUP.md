# Railway PostgreSQL Setup Guide

This guide will help you set up PostgreSQL on Railway for the Probly universal prediction market index.

## Step 1: Add PostgreSQL to Railway

1. **Go to your Railway project dashboard**
   - Navigate to https://railway.app/dashboard
   - Select your "probly" project

2. **Add PostgreSQL Database**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will automatically provision a PostgreSQL database
   - The database will be automatically connected to your project

3. **Environment Variables**
   Railway will automatically add these environment variables to your project:
   - `DATABASE_URL` - Full PostgreSQL connection string
   - `PGHOST` - Database host
   - `PGPORT` - Database port
   - `PGUSER` - Database username
   - `PGPASSWORD` - Database password
   - `PGDATABASE` - Database name

## Step 2: Deploy the Backend

1. **Push to GitHub**
   ```bash
   git push origin master
   ```

2. **Railway will automatically deploy**
   - Railway detects changes to the main branch
   - Builds the NestJS application
   - Connects to the PostgreSQL database
   - Runs database migrations automatically (synchronize: true in development)

## Step 3: Verify Deployment

1. **Check Railway Logs**
   - Go to your Railway project
   - Click on the backend service
   - Check the logs for any database connection errors

2. **Test the API Endpoints**
   ```bash
   # Test universal market index
   curl https://your-railway-url.railway.app/markets/universal/test
   
   # Test database stats
   curl https://your-railway-url.railway.app/markets/database/stats
   
   # Manual market sync
   curl -X POST https://your-railway-url.railway.app/markets/universal/sync
   ```

## Step 4: Monitor the Cron Job

The market sync service includes a cron job that runs every hour:

- **Automatic Sync**: Every hour, the system fetches markets from all platform APIs
- **Database Storage**: Markets are stored in PostgreSQL with standardized format
- **Performance Tracking**: Historical data is collected for CAPS scoring

## Database Schema

The PostgreSQL database includes these tables:

- `markets` - Core market information
- `market_outcomes` - Binary/multi-outcome data
- `market_performance` - Historical price/volume data
- `platform_performance` - CAPS scoring data
- `market_matches` - Links between similar markets
- `market_categories` - Market categorization

## API Endpoints

### Universal Market Index
- `GET /markets/universal/test` - Test API fetching
- `GET /markets/universal/search/:query` - Search across platforms
- `POST /markets/universal/sync` - Manual sync trigger

### Database Operations
- `GET /markets/database/stats` - Database statistics
- `GET /markets/database/search/:query` - Search stored markets

## Troubleshooting

### Database Connection Issues
- Check Railway environment variables
- Verify `DATABASE_URL` is set correctly
- Check Railway logs for connection errors

### Migration Issues
- The database uses `synchronize: true` in development
- Tables are created automatically on first run
- Check logs for any schema creation errors

### Cron Job Issues
- Check Railway logs for cron job execution
- Verify the service is running continuously
- Test manual sync endpoint

## Next Steps

After successful deployment:

1. **Monitor the cron job** - Check logs every hour for sync results
2. **Test search functionality** - Try searching for markets
3. **Add more platforms** - Integrate additional prediction market APIs
4. **Implement CAPS scoring** - Add performance tracking algorithm
5. **Build frontend** - Create UI for market discovery and search
