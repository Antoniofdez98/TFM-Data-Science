# Frontend Configuration

## Development

- Copy this file to `config/.env.local` for local development
- For Docker, environment variables are set in docker-compose.yml

## Environment Variables

### API Configuration

- `NEXT_PUBLIC_API_URL`: Backend API URL (must start with NEXT*PUBLIC* to be accessible in the browser)

## Usage

```bash
# Copy example file
cp config/.env.example config/.env.local

# Edit with your values
# Then update next.config.mjs to load from config/.env.local
```

## Notes

- Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser
- Other variables are only available server-side
- Rebuild required when changing environment variables
