
# Thad's CRM

A comprehensive Customer Relationship Management system built with Next.js, featuring customer management, product catalog, calendar integration, and AI assistant capabilities.

## Features

- **Customer Management**: Complete CRUD operations with financial tracking
- **Product Catalog**: Streamlined product management with categories
- **Calendar Integration**: Google Calendar sync capability
- **AI Assistant**: Smart suggestions and workflow automation
- **File Upload System**: AWS S3 integration for document storage
- **Responsive Design**: Works perfectly on all devices
- **Modern UI/UX**: Clean, professional interface with dark/light mode

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **UI Components**: Shadcn/ui, Tailwind CSS
- **File Storage**: AWS S3
- **Deployment**: Vercel

## Environment Variables

Create a `.env.local` file with the following variables:

```env
# Database
DATABASE_URL=postgresql://username:password@host:port/database

# Authentication
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000

# AWS S3 (for file uploads)
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
AWS_BUCKET_NAME=your-bucket-name
AWS_REGION=your-region
AWS_FOLDER_PREFIX=uploads/

# Google Calendar (optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## Getting Started

1. **Install dependencies:**
   ```bash
   yarn install
   ```

2. **Set up your database:**
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

3. **Run the development server:**
   ```bash
   yarn dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

## Deployment

This application is designed to be deployed on Vercel with a PostgreSQL database (Supabase recommended).

### Quick Deploy with Vercel + Supabase:

1. Create a Supabase project and get your DATABASE_URL
2. Push this repository to GitHub
3. Import the project to Vercel
4. Add environment variables in Vercel dashboard
5. Deploy!

## Database Schema

The application uses a comprehensive database schema with tables for:
- User authentication (NextAuth.js)
- Customers with financial information
- Products with categories
- Calendar events with Google sync
- File uploads with S3 integration
- Interactions and AI insights

## Features Overview

### Customer Management
- Create, edit, and delete customers
- Financial information tracking (monthly, annual, additional income)
- Status management (Active, Prospect, Converted, etc.)
- Contact information and notes

### Product Catalog
- Product management with categories
- SKU, pricing, and cost tracking
- File attachments for product documentation
- Product status management

### Dashboard
- Overview statistics
- Recent activities
- Quick action buttons for common tasks
- System status indicators

### AI Assistant
- Smart suggestions for follow-ups
- Meeting scheduling recommendations
- Customer interaction insights

## Support

For support, please create an issue in the GitHub repository.

## License

This project is private and proprietary.
