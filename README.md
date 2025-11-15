# Story AI Finder Hub

A modern AI-powered story generation platform built with Next.js 16, React 19, and Supabase.

## 🚀 Features

- **AI Story Generation**: Create custom stories using OpenAI's GPT models
- **User Authentication**: Secure authentication with Supabase Auth
- **Social Features**: Like, bookmark, and follow stories and authors
- **Rich Text Editor**: Professional blog post creation with Quill editor
- **Admin Panel**: Complete content management and user administration
- **Payment Integration**: Multiple payment gateways (Stripe, PayPal, Razorpay)
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **SEO Optimized**: Server-side rendering and meta tag management

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS, Radix UI, Lucide Icons
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **AI**: OpenAI API
- **Payments**: Stripe, PayPal, Razorpay
- **Deployment**: Vercel

## 📋 Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenAI API key

## 🚀 Quick Start

### 1. Clone and Install
```bash
git clone https://github.com/bipin4545/smutfinder.git
cd smutfinder
npm install
```

### 2. Environment Setup
Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required environment variables:
```env
# Supabase (Required)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# OpenAI (Required for AI features)
OPENAI_API_KEY=sk-your_openai_api_key

# App URL (Required)
NEXT_PUBLIC_APP_URL=https://your-vercel-app.vercel.app
```

### 3. Database Setup
Run the SQL files from the `supabase_setup.sql` in your Supabase dashboard to set up the database schema.

### 4. Development
```bash
npm run dev
```

Visit `http://localhost:3000`

## 📦 Deployment

### Vercel (Recommended)
1. Fork this repository
2. Connect your GitHub account to Vercel
3. Import the project
4. Add environment variables in Vercel dashboard
5. Deploy!

### Environment Variables for Production
Add these in your Vercel project settings:

**Required:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_APP_URL`

**Optional (Payments):**
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_SECRET_KEY`
- `PAYPAL_CLIENT_ID`
- `PAYPAL_CLIENT_SECRET`

## 📁 Project Structure

```
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── admin/             # Admin panel
│   ├── auth/              # Authentication pages
│   └── (pages)/           # Public pages
├── components/            # Reusable UI components
├── lib/                   # Utility functions
├── types/                 # TypeScript types
└── public/                # Static assets
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♂️ Support

For support, email contact@storyaifinder.com or join our Discord community.

---

**Built with ❤️ for story lovers everywhere**
