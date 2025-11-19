# TinyLink - URL Shortener

A modern, fast URL shortener built with React, TypeScript, and Lovable Cloud (Supabase backend).

## 🚀 Features

- ✅ Create short links with optional custom codes
- ✅ Automatic redirect with click tracking
- ✅ Real-time statistics dashboard
- ✅ Individual link analytics page
- ✅ Search and filter functionality
- ✅ Copy-to-clipboard functionality
- ✅ Health check endpoint
- ✅ Beautiful, responsive UI with dark mode support
- ✅ Form validation and error handling

## 🏗️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: TailwindCSS + shadcn/ui components
- **Backend**: Lovable Cloud (Supabase)
- **Database**: PostgreSQL
- **Deployment**: Vercel-ready

## 📋 API Endpoints

All API operations are handled through the Supabase client:

| Method | Purpose | Implementation |
|--------|---------|----------------|
| `supabase.from('links').select()` | List all links | Dashboard page |
| `supabase.from('links').insert()` | Create link (409 if exists) | Dashboard form |
| `supabase.from('links').select().eq('code', code)` | Get single link stats | Stats page |
| `supabase.from('links').delete().eq('code', code)` | Delete link | Dashboard table |
| `supabase.from('links').update()` | Update click count | Redirect page |

## 🌐 Routes

| Path | Purpose | Auth |
|------|---------|------|
| `/` | Dashboard (list, add, delete) | Public |
| `/code/:code` | Stats for a single code | Public |
| `/:code` | Redirect (302 or 404) | Public |
| `/healthz` | Health check | Public |

## 🔧 Local Development

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd tinylink

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:8080`

## 📦 Database Schema

```sql
CREATE TABLE links (
  id UUID PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,        -- 6-8 alphanumeric chars
  url TEXT NOT NULL,                -- Target URL
  clicks INTEGER DEFAULT 0,         -- Click counter
  last_clicked TIMESTAMP,           -- Last click time
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Code Validation

- Codes must match `[A-Za-z0-9]{6,8}` pattern
- Custom codes are globally unique
- Auto-generated if not provided
- Duplicate codes return 409 conflict

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. **Connect Repository**
   - Go to [Vercel](https://vercel.com)
   - Import your GitHub repository
   - Vercel will auto-detect the Vite configuration

2. **Configure Build Settings**
   ```
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

3. **Environment Variables**
   
   The Lovable Cloud backend is already configured. No additional environment variables needed for basic deployment.

4. **Deploy**
   - Click "Deploy"
   - Your app will be live in minutes!

### Custom Domain

After deployment, you can add a custom domain:
1. Go to Project Settings → Domains
2. Add your domain
3. Configure DNS records as instructed

## 🔍 Health Check

The `/healthz` endpoint returns:

```json
{
  "ok": true,
  "version": "1.0"
}
```

Access it at: `https://your-domain.com/healthz`

## 🎨 Design System

The app uses a modern, accessible design system:

- **Primary Color**: Purple (`262 83% 58%`)
- **Semantic tokens** for all colors
- **Responsive design** that works on all devices
- **Dark mode** support
- **Accessible** components from shadcn/ui

## 🧪 Testing Checklist

- ✅ `/healthz` returns 200 with correct JSON
- ✅ Creating a link works
- ✅ Duplicate codes return proper error
- ✅ Redirect works and increments click count
- ✅ Deletion stops redirect (shows 404)
- ✅ Dashboard shows all links
- ✅ Stats page shows individual link details
- ✅ Search/filter functionality works
- ✅ Copy-to-clipboard works
- ✅ Mobile responsive

## 📱 Features Breakdown

### Dashboard (`/`)
- Form to create short links
- Optional custom code input
- URL validation
- Table showing all links with:
  - Short code (clickable to stats)
  - Target URL (truncated with ellipsis)
  - Click count with icon
  - Last clicked timestamp
  - Copy and delete buttons
- Search/filter by code or URL
- Empty state messaging
- Loading states

### Stats Page (`/code/:code`)
- Large display of short URL
- Copy button for easy sharing
- Target URL with external link
- Total clicks counter
- Last clicked timestamp
- Created timestamp
- Link status indicator
- Back to dashboard button

### Redirect (`/:code`)
- Instant HTTP 302 redirect
- Updates click counter
- Updates last_clicked timestamp
- Returns 404 if link doesn't exist
- Shows friendly error page

### Health Check (`/healthz`)
- System status display
- Version information
- Session uptime counter
- API response preview
- Operational status indicator

## 🔐 Security

- Row Level Security (RLS) enabled
- Input validation on client and database
- URL validation before saving
- SQL injection protection via Supabase client
- XSS prevention through React
- Code format validation via database constraint

## 🛠️ Development Notes

### Code Standards
- TypeScript for type safety
- ESLint for code quality
- Semantic color tokens (no hardcoded colors)
- Component-based architecture
- Reusable UI components

### Performance
- Optimistic UI updates
- Efficient database queries with indexes
- Lazy loading where appropriate
- Minimized bundle size

## 📄 License

This project was built as part of a take-home assignment.

## 🤝 Contributing

This is a demonstration project. For production use, consider adding:
- User authentication
- Link expiration
- Custom domain support for short links
- QR code generation
- Advanced analytics
- Rate limiting
- Link categories/tags

## 📞 Support

For issues or questions, please refer to the project documentation or contact the development team.

---

Built with ❤️ using Lovable Cloud