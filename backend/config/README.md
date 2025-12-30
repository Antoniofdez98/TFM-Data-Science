# Backend Configuration

## Development

- Copy this file to `config/.env` for local development
- For Docker, environment variables are set in docker-compose.yml

## Environment Variables

### Server

- `NODE_ENV`: Environment mode (development, production, test)
- `PORT`: Server port (default: 3000)

### MySQL Database

- `MYSQL_HOST`: MySQL host (default: localhost)
- `MYSQL_PORT`: MySQL port (default: 3306)
- `MYSQL_DATABASE`: Database name
- `MYSQL_USER`: Database user
- `MYSQL_PASSWORD`: Database password

### MongoDB Database

- `MONGODB_URI`: Full MongoDB connection URI

### CORS

- `FRONTEND_URL`: Frontend URL for CORS configuration

## Usage

```bash
# Copy example file
cp config/.env.example config/.env

# Edit with your values
# Then update the application to load from config/.env
```
