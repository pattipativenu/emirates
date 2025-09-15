# Supabase Setup Guide for Emirates PulseOps

## 🚀 Quick Setup Steps

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up/Login and create a new project
3. Wait for the project to be ready (2-3 minutes)

### 2. Get Your Credentials
1. Go to **Settings** → **API** in your Supabase dashboard
2. Copy your **Project URL** and **anon public key**

### 3. Configure Environment Variables
1. Open `.env.local` in your project root
2. Replace the placeholder values:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Set Up Database Schema
1. Go to **SQL Editor** in your Supabase dashboard
2. Copy and paste the contents of `supabase-schema.sql`
3. Click **Run** to create all tables and sample data

### 5. Install Dependencies
```bash
npm install @supabase/supabase-js
```

### 6. Test the Connection
1. Start your development server: `npm run dev`
2. Check the browser console for any connection errors
3. The Live Alerts panel should now show real data from Supabase

## 🔧 Available Features

### Real-time Data
- **Live Alerts**: Automatically updates when new alerts are created
- **Operational Health**: Real-time metrics updates
- **Crew Status**: Live crew availability updates
- **Aircraft Status**: Real-time aircraft tracking

### Database Operations
- **Create**: Add new alerts, crew members, aircraft
- **Read**: Fetch operational data with filtering and sorting
- **Update**: Modify alert status, crew availability, aircraft status
- **Delete**: Remove outdated records (implement as needed)

### Custom Hooks Available
- `useOperationalHealth()` - Get operational metrics
- `useAlerts(limit)` - Get alerts with real-time updates
- `useCrewMembers()` - Get crew data
- `useAircraft()` - Get aircraft data

## 🔒 Security Notes

### Row Level Security (RLS)
- All tables have RLS enabled
- Current policies allow all operations (development only)
- **Important**: Restrict policies for production use

### Environment Variables
- Never commit `.env.local` to version control
- Use different credentials for development/production
- Consider using Supabase's built-in auth for user management

## 📊 Sample Data Included

The schema includes sample data for:
- 1 operational health record
- 4 sample alerts (different severities)
- 4 crew members (different statuses)
- 4 aircraft (different models and statuses)

## 🛠️ Customization

### Adding New Tables
1. Create table in Supabase SQL Editor
2. Add TypeScript types to `src/lib/supabase.ts`
3. Create service methods in `src/services/supabaseService.ts`
4. Create custom hooks in `src/hooks/useSupabase.ts`

### Real-time Subscriptions
All major data types support real-time updates:
```typescript
// Example: Subscribe to new alerts
const subscription = SupabaseService.subscribeToAlerts((newAlert) => {
  console.log('New alert:', newAlert)
})

// Don't forget to unsubscribe
subscription.unsubscribe()
```

## 🐛 Troubleshooting

### Common Issues
1. **Connection Error**: Check your environment variables
2. **CORS Error**: Ensure your domain is added to Supabase settings
3. **RLS Error**: Check your database policies
4. **Type Errors**: Regenerate types with Supabase CLI

### Useful Commands
```bash
# Install Supabase CLI
npm install -g supabase

# Generate TypeScript types
supabase gen types typescript --project-id your-project-id > src/types/supabase.ts
```

## 📈 Next Steps

1. **Authentication**: Add user authentication with Supabase Auth
2. **File Storage**: Use Supabase Storage for aircraft images
3. **Edge Functions**: Create serverless functions for complex operations
4. **Analytics**: Set up Supabase Analytics for usage tracking

## 🔗 Useful Links

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)