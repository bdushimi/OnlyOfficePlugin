# OnlyOffice Demo (React + Express)

This project demonstrates integrating OnlyOffice Cloud API with a React frontend and an Express backend to:

- Create, edit, and delete template documents
- Merge runtime data (e.g., book loan details) into templates to produce printable docs

## Prerequisites

- Node.js 18+
- OnlyOffice Cloud API credentials (App ID and Secret)

## OnlyOffice Cloud API Setup

1. **Register for OnlyOffice Cloud API**:
   - Visit [OnlyOffice Cloud](https://www.onlyoffice.com/cloud-office.aspx)
   - Sign up for a developer account
   - Create a new application to get your App ID and Secret

2. **Configure Environment Variables**:
   ```bash
   export ONLYOFFICE_CLOUD_APP_ID="your_app_id_here"
   export ONLYOFFICE_CLOUD_APP_SECRET="your_app_secret_here"
   export EXTERNAL_BASE_URL="https://your-public-url.com"  # Required for callbacks
   ```

## Installation and Setup

```bash
cd /Users/dushi/dev-env/onlyOfficeDemo
npm run setup
npm run dev
```

- Backend API: `http://localhost:4000`
- Frontend UI: `http://localhost:5173`

## Features

- Template CRUD stored locally under `storage/templates`
- Upload/download templates (`.docx`)
- Edit a template using OnlyOffice Cloud embedded editor
- Data merge endpoint to fill placeholders like `{{student_name}}`, `{{book_title}}`, etc., and generate a printable `.docx` or `.pdf`

## OnlyOffice Cloud API Integration

This application uses OnlyOffice Cloud API, which provides:

- Cloud-based document editing
- Real-time collaboration features
- Automatic updates and maintenance
- Scalable infrastructure
- PDF conversion capabilities

The editor is loaded from OnlyOffice Cloud and communicates with your backend via callbacks.

## Public URL Requirement

OnlyOffice Cloud requires your application to be accessible via a public URL for:
- Document file access
- Callback handling for save operations

You can use services like:
- **ngrok**: `ngrok http 4000`
- **Cloudflare Tunnel**: `cloudflared tunnel --url http://localhost:4000`
- **Localtunnel**: `npx localtunnel --port 4000`

Set the `EXTERNAL_BASE_URL` environment variable to your public URL.

## Placeholder format

Use double curly braces in the template document, e.g. `{{student_name}}`, `{{class}}`, `{{book_isbn}}`, `{{barcode}}`, `{{loan_date}}`, `{{return_date}}`, `{{school_name}}`.

## Security notes

- Store your OnlyOffice Cloud credentials securely
- Use HTTPS for production deployments
- Implement proper authentication and authorization
- Consider rate limiting for API calls

## API Endpoints

- `GET /api/health` - Health check with credential status
- `GET /api/templates` - List all templates
- `POST /api/templates` - Upload a new template
- `GET /api/templates/:name` - Download a template
- `DELETE /api/templates/:name` - Delete a template
- `GET /api/editor/config` - Get OnlyOffice Cloud editor configuration
- `POST /api/editor/callback/:name` - Handle editor save callbacks
- `POST /api/merge` - Merge data into a template
- `GET /api/output/:name` - Download generated files

## Troubleshooting

1. **"Credentials not configured" error**: Set the environment variables for `ONLYOFFICE_CLOUD_APP_ID` and `ONLYOFFICE_CLOUD_APP_SECRET`

2. **"Failed to create document" error**: Check your API credentials and ensure your `EXTERNAL_BASE_URL` is publicly accessible

3. **Editor not loading**: Verify your public URL is accessible and OnlyOffice Cloud can reach your callback endpoints 