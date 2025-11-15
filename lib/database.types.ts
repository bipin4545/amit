/**
 * Supabase Database TypeScript Definitions
 * Auto-generated types matching the database schema
 */

// =====================================================
// ENUMS
// =====================================================

export type SubscriptionPlan = 'free' | 'premium' | 'vip';
export type UserRole = 'user' | 'admin' | 'moderator';
export type StoryStatus = 'draft' | 'published' | 'archived';
export type BlogPostStatus = 'draft' | 'published' | 'scheduled';
export type TransactionType = 'credit_purchase' | 'subscription' | 'refund' | 'bonus' | 'story_generation';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
export type PaymentMethod = 'stripe' | 'paypal' | 'razorpay' | 'free' | 'admin';
export type ContactStatus = 'new' | 'read' | 'replied' | 'archived';
export type NotificationType = 'like' | 'comment' | 'follow' | 'mention' | 'system' | 'credit' | 'subscription';
export type ContentType = 'story' | 'blog';

// =====================================================
// DATABASE TABLES
// =====================================================

export interface UserProfile {
  id: string; // UUID, references auth.users
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  
  // Credits & Subscription
  credits: number;
  subscription_plan: SubscriptionPlan;
  subscription_expires_at: string | null; // ISO timestamp
  
  // Role
  role: UserRole;
  
  // Preferences
  favorite_genres: string[];
  default_spiciness: number; // 1-5
  default_pace: string;
  
  // Statistics
  stories_generated: number;
  total_views: number;
  total_likes: number;
  
  // Account Status
  is_email_verified: boolean;
  is_active: boolean;
  last_login: string; // ISO timestamp
  
  // Timestamps
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface Story {
  id: string; // UUID
  user_id: string; // UUID, references auth.users
  
  // Content
  title: string;
  content: string;
  excerpt: string | null;
  slug: string | null;
  
  // AI Generation Prompt
  prompt_tropes: string[];
  prompt_tone: string[];
  prompt_characters: string[];
  prompt_setting: string[];
  prompt_orientation: string[];
  prompt_pace: string | null;
  prompt_spiciness: string | null;
  prompt_custom_input: string | null;
  
  // Metadata
  word_count: number;
  reading_time: number; // minutes
  language: string;
  ai_model: string;
  
  // Organization
  tags: string[];
  categories: string[];
  
  // Status & Visibility
  status: StoryStatus;
  is_public: boolean;
  is_featured: boolean;
  is_deleted: boolean;
  
  // Statistics
  views: number;
  likes: number;
  bookmarks: number;
  shares: number;
  downloads: number;
  comments_count: number;
  
  // SEO
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string[] | null;
  
  // Timestamps
  published_at: string | null; // ISO timestamp
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface Category {
  id: string; // UUID
  name: string;
  slug: string;
  description: string | null;
  
  // Type
  type: ContentType;
  
  // Hierarchy
  parent_id: string | null; // UUID
  
  // Statistics
  post_count: number;
  total_views: number;
  total_likes: number;
  
  // Status
  is_active: boolean;
  sort_order: number;
  
  // Timestamps
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface Tag {
  id: string; // UUID
  name: string;
  slug: string;
  
  // Type
  type: ContentType;
  
  // Statistics
  usage_count: number;
  total_views: number;
  total_likes: number;
  
  // Status
  is_active: boolean;
  
  // Timestamps
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface BlogPost {
  id: string; // UUID
  
  // Content
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  
  // Author
  author_id: string | null; // UUID, references auth.users
  
  // Organization
  category: string | null;
  tags: string[];
  
  // Media
  cover_image: string | null;
  
  // Status
  status: BlogPostStatus;
  is_featured: boolean;
  is_deleted: boolean;
  
  // Metadata
  word_count: number;
  reading_time: number;
  
  // SEO
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string[] | null;
  
  // Statistics
  views: number;
  likes: number;
  comments_count: number;
  shares: number;
  
  // Timestamps
  published_at: string | null; // ISO timestamp
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface Comment {
  id: string; // UUID
  
  // Relations
  story_id: string | null; // UUID
  blog_post_id: string | null; // UUID
  user_id: string; // UUID
  parent_id: string | null; // UUID for nested comments
  
  // Content
  content: string;
  
  // Status
  is_edited: boolean;
  is_deleted: boolean;
  
  // Statistics
  likes: number;
  
  // Timestamps
  edited_at: string | null; // ISO timestamp
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface Bookmark {
  id: string; // UUID
  user_id: string; // UUID
  story_id: string | null; // UUID
  blog_post_id: string | null; // UUID
  
  // Organization
  folder: string;
  notes: string | null;
  
  // Timestamps
  created_at: string; // ISO timestamp
}

export interface Like {
  id: string; // UUID
  user_id: string; // UUID
  story_id: string | null; // UUID
  blog_post_id: string | null; // UUID
  comment_id: string | null; // UUID
  
  created_at: string; // ISO timestamp
}

export interface Follow {
  id: string; // UUID
  follower_id: string; // UUID - user who follows
  following_id: string; // UUID - user being followed
  
  created_at: string; // ISO timestamp
}

export interface Transaction {
  id: string; // UUID
  user_id: string; // UUID
  
  // Transaction Details
  type: TransactionType;
  amount: number; // Decimal
  currency: string; // ISO currency code (USD, EUR, etc.)
  credits: number; // Credits added/deducted
  
  // Payment Details
  payment_method: PaymentMethod | null;
  payment_id: string | null;
  
  // Status
  status: TransactionStatus;
  
  // Description & Metadata
  description: string;
  metadata: Record<string, any>; // JSONB
  
  // Timestamps
  processed_at: string | null; // ISO timestamp
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
}

export interface ContactMessage {
  id: string; // UUID
  
  // Contact Details
  name: string;
  email: string;
  subject: string;
  message: string;
  
  // User reference (if logged in)
  user_id: string | null; // UUID
  
  // Status
  status: ContactStatus;
  admin_notes: string | null;
  
  // Timestamps
  replied_at: string | null; // ISO timestamp
  created_at: string; // ISO timestamp
}

export interface Notification {
  id: string; // UUID
  user_id: string; // UUID
  
  // Notification Details
  type: NotificationType;
  title: string;
  message: string;
  
  // Links
  action_url: string | null;
  
  // Related Content
  related_user_id: string | null; // UUID
  related_story_id: string | null; // UUID
  related_comment_id: string | null; // UUID
  
  // Status
  is_read: boolean;
  
  // Timestamps
  read_at: string | null; // ISO timestamp
  created_at: string; // ISO timestamp
}

export interface AdminLog {
  id: string; // UUID
  admin_id: string | null; // UUID
  
  // Action Details
  action: string;
  resource_type: string;
  resource_id: string | null; // UUID
  
  // Changes
  changes: Record<string, any>; // JSONB
  
  // Context
  ip_address: string | null;
  user_agent: string | null;
  
  created_at: string; // ISO timestamp
}

// =====================================================
// VIEWS
// =====================================================

export interface PopularStory extends Story {
  author_username: string;
  author_name: string;
  author_avatar: string | null;
  popularity_score: number;
}

export interface TrendingStory extends Story {
  author_username: string;
  author_name: string;
  author_avatar: string | null;
  popularity_score: number;
}

export interface UserStatistics {
  id: string;
  username: string;
  full_name: string;
  credits: number;
  subscription_plan: SubscriptionPlan;
  total_stories: number;
  total_views: number;
  total_likes: number;
  total_bookmarks: number;
  followers: number;
  following: number;
}

// =====================================================
// EXTENDED TYPES WITH RELATIONS
// =====================================================

export interface StoryWithAuthor extends Story {
  author: UserProfile;
}

export interface StoryWithEngagement extends Story {
  author: UserProfile;
  has_liked?: boolean;
  has_bookmarked?: boolean;
  comments?: CommentWithAuthor[];
}

export interface CommentWithAuthor extends Comment {
  author: UserProfile;
  replies?: CommentWithAuthor[];
}

export interface BlogPostWithAuthor extends BlogPost {
  author: UserProfile;
}

export interface NotificationWithUser extends Notification {
  related_user?: UserProfile;
  related_story?: Story;
}

// =====================================================
// INSERT TYPES (for creating new records)
// =====================================================

export type InsertUserProfile = Omit<UserProfile, 'id' | 'created_at' | 'updated_at'> & {
  id: string; // Must match auth.users.id
};

export type InsertStory = Omit<Story, 'id' | 'word_count' | 'reading_time' | 'slug' | 'created_at' | 'updated_at'>;

export type InsertBlogPost = Omit<BlogPost, 'id' | 'word_count' | 'reading_time' | 'slug' | 'created_at' | 'updated_at'>;

export type InsertComment = Omit<Comment, 'id' | 'is_edited' | 'edited_at' | 'created_at' | 'updated_at'>;

export type InsertBookmark = Omit<Bookmark, 'id' | 'created_at'>;

export type InsertLike = Omit<Like, 'id' | 'created_at'>;

export type InsertFollow = Omit<Follow, 'id' | 'created_at'>;

export type InsertTransaction = Omit<Transaction, 'id' | 'processed_at' | 'created_at' | 'updated_at'>;

export type InsertContactMessage = Omit<ContactMessage, 'id' | 'status' | 'admin_notes' | 'replied_at' | 'created_at'>;

export type InsertNotification = Omit<Notification, 'id' | 'is_read' | 'read_at' | 'created_at'>;

export type InsertCategory = Omit<Category, 'id' | 'post_count' | 'total_views' | 'total_likes' | 'created_at' | 'updated_at'>;

export type InsertTag = Omit<Tag, 'id' | 'usage_count' | 'total_views' | 'total_likes' | 'created_at' | 'updated_at'>;

// =====================================================
// UPDATE TYPES (for updating existing records)
// =====================================================

export type UpdateUserProfile = Partial<Omit<UserProfile, 'id' | 'created_at' | 'updated_at'>>;

export type UpdateStory = Partial<Omit<Story, 'id' | 'user_id' | 'created_at' | 'updated_at'>>;

export type UpdateBlogPost = Partial<Omit<BlogPost, 'id' | 'created_at' | 'updated_at'>>;

export type UpdateComment = Partial<Omit<Comment, 'id' | 'user_id' | 'story_id' | 'blog_post_id' | 'created_at' | 'updated_at'>>;

export type UpdateBookmark = Partial<Omit<Bookmark, 'id' | 'user_id' | 'story_id' | 'blog_post_id' | 'created_at'>>;

export type UpdateTransaction = Partial<Omit<Transaction, 'id' | 'user_id' | 'created_at' | 'updated_at'>>;

export type UpdateNotification = Partial<Omit<Notification, 'id' | 'user_id' | 'created_at'>>;

// =====================================================
// QUERY FILTERS
// =====================================================

export interface StoryFilters {
  user_id?: string;
  status?: StoryStatus;
  is_public?: boolean;
  is_featured?: boolean;
  tags?: string[];
  categories?: string[];
  search?: string;
  min_word_count?: number;
  max_word_count?: number;
}

export interface BlogPostFilters {
  author_id?: string;
  status?: BlogPostStatus;
  category?: string;
  tags?: string[];
  is_featured?: boolean;
  search?: string;
}

export interface TransactionFilters {
  user_id?: string;
  type?: TransactionType;
  status?: TransactionStatus;
  payment_method?: PaymentMethod;
  date_from?: string;
  date_to?: string;
}

// =====================================================
// PAGINATION
// =====================================================

export interface PaginationParams {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  count: number;
  page: number;
  limit: number;
  total_pages: number;
  has_more: boolean;
}

// =====================================================
// API RESPONSE TYPES
// =====================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface StoryGenerationRequest {
  tropes: string[];
  tone: string[];
  characters: string[];
  setting: string[];
  orientation: string[];
  pace: string;
  spiciness: string;
  customInput?: string;
}

export interface StoryGenerationResponse {
  story: Story;
  credits_remaining: number;
}

// =====================================================
// DASHBOARD STATS
// =====================================================

export interface AdminDashboardStats {
  total_users: number;
  total_stories: number;
  published_stories: number;
  published_blogs: number;
  total_views: number;
  total_likes: number;
  completed_transactions: number;
  total_revenue: number;
}

export interface UserDashboardStats {
  stories_count: number;
  drafts_count: number;
  published_count: number;
  total_views: number;
  total_likes: number;
  total_bookmarks: number;
  followers_count: number;
  following_count: number;
  credits_remaining: number;
}

// =====================================================
// HELPER TYPES
// =====================================================

export interface SelectOption {
  value: string;
  label: string;
}

export interface StoryPromptOptions {
  tropes: SelectOption[];
  tones: SelectOption[];
  characters: SelectOption[];
  settings: SelectOption[];
  orientations: SelectOption[];
  paces: SelectOption[];
  spiciness: SelectOption[];
}

// =====================================================
// TYPE GUARDS
// =====================================================

export function isStory(content: Story | BlogPost): content is Story {
  return 'prompt_tropes' in content;
}

export function isBlogPost(content: Story | BlogPost): content is BlogPost {
  return 'author_id' in content && !('prompt_tropes' in content);
}

export function hasUserLiked(likes: Like[], userId: string, contentId: string): boolean {
  return likes.some(
    like => like.user_id === userId && 
    (like.story_id === contentId || like.blog_post_id === contentId || like.comment_id === contentId)
  );
}

export function hasUserBookmarked(bookmarks: Bookmark[], userId: string, contentId: string): boolean {
  return bookmarks.some(
    bookmark => bookmark.user_id === userId && 
    (bookmark.story_id === contentId || bookmark.blog_post_id === contentId)
  );
}

// =====================================================
// EXPORT ALL
// =====================================================

export type Database = {
  public: {
    Tables: {
      user_profiles: {
        Row: UserProfile;
        Insert: InsertUserProfile;
        Update: UpdateUserProfile;
      };
      stories: {
        Row: Story;
        Insert: InsertStory;
        Update: UpdateStory;
      };
      categories: {
        Row: Category;
        Insert: InsertCategory;
        Update: Partial<Category>;
      };
      tags: {
        Row: Tag;
        Insert: InsertTag;
        Update: Partial<Tag>;
      };
      blog_posts: {
        Row: BlogPost;
        Insert: InsertBlogPost;
        Update: UpdateBlogPost;
      };
      comments: {
        Row: Comment;
        Insert: InsertComment;
        Update: UpdateComment;
      };
      bookmarks: {
        Row: Bookmark;
        Insert: InsertBookmark;
        Update: UpdateBookmark;
      };
      likes: {
        Row: Like;
        Insert: InsertLike;
        Update: never;
      };
      follows: {
        Row: Follow;
        Insert: InsertFollow;
        Update: never;
      };
      transactions: {
        Row: Transaction;
        Insert: InsertTransaction;
        Update: UpdateTransaction;
      };
      contact_messages: {
        Row: ContactMessage;
        Insert: InsertContactMessage;
        Update: Partial<ContactMessage>;
      };
      notifications: {
        Row: Notification;
        Insert: InsertNotification;
        Update: UpdateNotification;
      };
      admin_logs: {
        Row: AdminLog;
        Insert: Omit<AdminLog, 'id' | 'created_at'>;
        Update: never;
      };
    };
    Views: {
      popular_stories: {
        Row: PopularStory;
      };
      trending_stories: {
        Row: TrendingStory;
      };
      user_statistics: {
        Row: UserStatistics;
      };
    };
    Functions: {
      get_follower_count: {
        Args: { p_user_id: string };
        Returns: number;
      };
      get_following_count: {
        Args: { p_user_id: string };
        Returns: number;
      };
      has_user_liked: {
        Args: {
          p_user_id: string;
          p_story_id?: string;
          p_blog_post_id?: string;
          p_comment_id?: string;
        };
        Returns: boolean;
      };
      has_user_bookmarked: {
        Args: {
          p_user_id: string;
          p_story_id?: string;
          p_blog_post_id?: string;
        };
        Returns: boolean;
      };
      deduct_user_credits: {
        Args: {
          p_user_id: string;
          p_credits: number;
          p_description: string;
        };
        Returns: boolean;
      };
      add_user_credits: {
        Args: {
          p_user_id: string;
          p_credits: number;
          p_description: string;
        };
        Returns: void;
      };
    };
  };
};

