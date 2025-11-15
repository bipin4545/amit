# Story AI Finder Hub Project Guide

## Overview
**Description**: Story AI Finder Hub is a platform for generating, sharing, and discovering AI-generated stories. Users can create accounts, generate stories based on various parameters like tropes, tones, characters, settings, and orientations, subscribe to premium plans, bookmark and like stories, follow authors, and read blog posts about writing.

**Tech Stack**: Next.js 16 (App Router), React 19, TypeScript, TailwindCSS, Supabase (Authentication, Database, Storage), Radix UI components, Lucide icons, React Query for data fetching, React Hook Form, Zod for validation.

**Features**: User authentication and profiles, AI story generation, subscription management with multiple payment providers (Stripe, PayPal, Razorpay), social features (bookmarks, likes, follows), blog system with categories, admin panel for user management and content moderation, contact form.

## Architecture
**Design**: Full-stack web application using Next.js for both frontend and API routes. Supabase provides backend services including PostgreSQL database, authentication, real-time subscriptions, and file storage.

**Technologies**:
- **Frontend**: Next.js App Router, React with TypeScript, TailwindCSS for styling, Radix UI for accessible components, Lucide React for icons
- **Backend**: Supabase (PostgreSQL with Row Level Security), Next.js API routes for custom logic
- **Authentication**: Supabase Auth with custom user profiles and roles
- **Database**: PostgreSQL via Supabase with tables for users, stories, subscriptions, payments, bookmarks, follows, likes, blog posts, categories, contacts
- **Payments**: Integration with Stripe, PayPal, and Razorpay for subscription management
- **AI**: OpenAI API for story generation (configured via OPENAI_SETUP.md)
- **Deployment**: Likely Netlify or similar (based on deploy_web_app tool availability)

## User Defined Namespaces
*(Initially blank - to be populated as patterns emerge)*

## Components
**Auth System**: Supabase authentication with email/password, social logins possible. User profiles extend auth.users with additional fields like role, subscription status, credits. Roles: user, admin, moderator. Automatic profile creation on signup via database trigger.

**Story Generation System**: Core feature allowing users to generate AI stories based on parameters: tropes, tone, characters, setting, orientation, pace, spiciness, custom input. Stories stored in database with metadata, can be published, featured, have view/like/bookmark counts. API route at /app/api/generate-story.

**Payment & Subscription System**: Multiple plans (free, plus, premium). Integrations with Stripe, PayPal, Razorpay. Tables for subscriptions and payments with status tracking. Credits system for free users.

**Social Features**: Bookmark stories, like stories, follow authors. Tables: bookmarks, likes, follows with proper constraints and RLS policies.

**Blog System**: Content management system for writing tips, story ideas, etc. Blog posts with categories, SEO fields, status (draft/published/archived). Admin can manage all posts.

**Admin Panel**: Located at /app/admin. User management, subscription oversight, contact form responses, content moderation.

## Implementation Patterns
- **Routing**: Next.js App Router with file-based routing. Pages in /app directory (about, account, admin/users, api/generate-story, api/payments, etc.)
- **API Routes**: Custom API endpoints in /app/api for story generation, payment handling
- **Components**: Reusable UI components in /components, shadcn/ui styled components in /components/ui
- **Data Fetching**: Supabase client for database operations, React Query for caching and synchronization
- **Styling**: TailwindCSS with custom design system, CSS variables for theming
- **Forms**: React Hook Form with Zod schemas for validation
- **Types**: TypeScript types defined in /types/supabase.ts for database schema
- **Utilities**: Custom hooks and utils in /lib, slug generation in /lib/slug-utils.ts
- **Configuration**: Environment variables for Supabase, OpenAI, payment providers
- **Security**: Row Level Security on all database tables with appropriate policies for user, admin, and public access
- **Testing**: TestSprite integration for automated testing (testsprite_tests directory present)