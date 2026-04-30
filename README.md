# MofuBrand Inventory Management System

A robust, full-stack E-commerce and Inventory Management application built with modern web technologies. This project features a complete shopping experience, from product discovery and reviews to cart management and secure checkout.

## 🚀 Tech Stack

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/) (Google OAuth & Credentials)
- **Storage**: [Supabase](https://supabase.com/)
- **Email**: [Nodemailer](https://nodemailer.com/)
- **UI Components**: Radix UI & Lucide Icons

## ✨ Key Features

- **Authentication**: Secure login with Google OAuth or Email/Password credentials.
- **Email Verification**: Mandatory email verification flow for new account registrations.
- **Inventory Management**: Create, update, and delete categories and products.
- **Product Gallery**: Dynamic product display with sale badges, "new" tags, and featured status.
- **Shopping Cart**: Real-time cart management and persistent order history.
- **Reviews**: Integrated product rating and review system.
- **Cloud Storage**: Seamless image uploads and management using Supabase buckets.
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop views.

## 🛠️ Getting Started

### Prerequisites

- Node.js 18+ 
- Docker (optional, for local DB/Supabase)
- A PostgreSQL database (e.g., Supabase or local)

### Environment Variables

Create a `.env` file in the root directory and add the following:

```env
# Database
DATABASE_URL="your_postgresql_url"
DIRECT_URL="your_direct_postgresql_url"

# NextAuth
NEXTAUTH_SECRET="your_nextauth_secret"
NEXTAUTH_URL="http://localhost:3000"

# OAuth
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"

# Supabase (Storage)
NEXT_PUBLIC_SUPABASE_URL="your_supabase_url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your_supabase_anon_key"
SUPABASE_SERVICE_ROLE_KEY="your_supabase_service_role_key"

# Email (SMTP)
EMAIL_SERVER_HOST="smtp.example.com"
EMAIL_SERVER_PORT=587
EMAIL_SERVER_USER="your_email@example.com"
EMAIL_SERVER_PASSWORD="your_email_password"
EMAIL_FROM="noreply@example.com"
```

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   cd YOUR_REPO_NAME
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Database Setup**:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

## 🐳 Docker Support

You can also run the entire stack locally using Docker:

```bash
# Run local environment
npm run docker:local

# Run with local Supabase stack
npm run docker:supabase
```

## 📄 License

This project is licensed under the MIT License.
