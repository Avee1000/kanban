# Next Play Task Board

A responsive Kanban task board built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Features

- Four-column Kanban workflow: To Do, In Progress, In Review, and Done
- Native drag-and-drop status updates
- Automatic Supabase anonymous guest sessions
- Row Level Security for guest-owned tasks
- Task creation, editing, status changes, and deletion
- Search and priority filtering
- Team members with multi-assignee task assignments
- Custom labels, task tagging, and label filtering
- Due-date urgency indicators and board statistics
- Task detail drawer with comments and a timestamped activity history
- Loading, empty, demo, and error states
- Responsive desktop and mobile layouts

## Supabase setup

1. Create a free Supabase project.
2. Enable **Anonymous sign-ins** under Authentication > Providers.
3. Run the contents of `supabase/schema.sql` in the Supabase SQL Editor. Re-run it for an existing board to add team members, labels, and their RLS-protected task relations.
4. Copy `.env.example` to `.env.local`.
5. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
6. Restart the Next.js development server.

The app uses the public anon key only. Never add the Supabase service-role key to this project.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Without Supabase environment variables, the app runs in a local demo mode so the interface can be explored.
