import mongoose from 'mongoose';

// User Model
export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  avatar?: string;
  role: 'user' | 'admin';
  credits: number;
  subscription: {
    plan: 'free' | 'premium' | 'vip';
    expiresAt?: Date;
  };
  preferences: {
    favoriteGenres: string[];
    spiciness: number;
    pace: string;
  };
  stats: {
    storiesGenerated: number;
    totalViews: number;
    joinDate: Date;
    lastLogin: Date;
  };
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't include password in queries by default
  },
  avatar: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  credits: {
    type: Number,
    default: 10,
    min: 0
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'premium', 'vip'],
      default: 'free'
    },
    expiresAt: Date
  },
  preferences: {
    favoriteGenres: [String],
    spiciness: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    pace: {
      type: String,
      default: 'Medium Story (1000-2000 words)'
    }
  },
  stats: {
    storiesGenerated: {
      type: Number,
      default: 0
    },
    totalViews: {
      type: Number,
      default: 0
    },
    joinDate: {
      type: Date,
      default: Date.now
    },
    lastLogin: {
      type: Date,
      default: Date.now
    }
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  resetPasswordToken: String,
  resetPasswordExpires: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Story Model
export interface IStory {
  _id: string;
  title: string;
  content: string;
  author: mongoose.Types.ObjectId | IUser;
  prompt: {
    tropes: string[];
    tone: string[];
    characters: string[];
    setting: string[];
    orientation: string[];
    pace: string;
    spiciness: string;
    customInput?: string;
  };
  metadata: {
    wordCount: number;
    readingTime: number;
    language: string;
    aiModel: string;
  };
  stats: {
    views: number;
    likes: number;
    downloads: number;
    shares: number;
  };
  tags: string[];
  categories: string[];
  isPublic: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const StorySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Story title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Story content is required']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  prompt: {
    tropes: [{
      type: String,
      trim: true
    }],
    tone: [{
      type: String,
      trim: true
    }],
    characters: [{
      type: String,
      trim: true
    }],
    setting: [{
      type: String,
      trim: true
    }],
    orientation: [{
      type: String,
      trim: true
    }],
    pace: {
      type: String,
      required: true
    },
    spiciness: {
      type: String,
      required: true
    },
    customInput: String
  },
  metadata: {
    wordCount: {
      type: Number,
      default: 0
    },
    readingTime: {
      type: Number, // in minutes
      default: 0
    },
    language: {
      type: String,
      default: 'en'
    },
    aiModel: {
      type: String,
      default: 'gpt-4o-mini'
    }
  },
  stats: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    downloads: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  categories: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Blog Post Model
export interface IBlogPost {
  _id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  author: mongoose.Types.ObjectId | IUser;
  category: string;
  tags: string[];
  featured: boolean;
  status: 'draft' | 'published' | 'scheduled';
  publishDate?: Date;
  metadata: {
    wordCount: number;
    readingTime: number;
    seoTitle?: string;
    seoDescription?: string;
    keywords?: string[];
  };
  stats: {
    views: number;
    likes: number;
    comments: number;
    shares: number;
  };
  coverImage?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BlogPostSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Blog title is required'],
    trim: true,
    maxlength: [200, 'Title cannot be more than 200 characters']
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  content: {
    type: String,
    required: [true, 'Blog content is required']
  },
  excerpt: {
    type: String,
    trim: true,
    maxlength: [500, 'Excerpt cannot be more than 500 characters']
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  featured: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'scheduled'],
    default: 'draft'
  },
  publishDate: Date,
  metadata: {
    wordCount: {
      type: Number,
      default: 0
    },
    readingTime: {
      type: Number, // in minutes
      default: 0
    },
    seoTitle: String,
    seoDescription: String,
    keywords: [String]
  },
  stats: {
    views: {
      type: Number,
      default: 0
    },
    likes: {
      type: Number,
      default: 0
    },
    comments: {
      type: Number,
      default: 0
    },
    shares: {
      type: Number,
      default: 0
    }
  },
  coverImage: String,
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Transaction Model
export interface ITransaction {
  _id: string;
  user: mongoose.Types.ObjectId | IUser;
  type: 'credit_purchase' | 'subscription' | 'refund' | 'bonus';
  amount: number;
  currency: string;
  credits: number; // Credits awarded/deducted
  paymentMethod: 'stripe' | 'paypal' | 'crypto' | 'free' | 'admin';
  paymentId?: string; // External payment provider ID
  status: 'pending' | 'completed' | 'failed' | 'cancelled' | 'refunded';
  description: string;
  metadata: {
    plan?: string;
    subscriptionId?: string;
    invoiceUrl?: string;
    failureReason?: string;
  };
  processedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['credit_purchase', 'subscription', 'refund', 'bonus'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'USD',
    uppercase: true
  },
  credits: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['stripe', 'paypal', 'crypto', 'free', 'admin'],
    required: true
  },
  paymentId: {
    type: String,
    sparse: true // Allows null values but ensures uniqueness when present
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled', 'refunded'],
    default: 'pending'
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  metadata: {
    plan: String,
    subscriptionId: String,
    invoiceUrl: String,
    failureReason: String
  },
  processedAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Initialize models
const models = mongoose.models;

export const User = models.User || mongoose.model<IUser>('User', UserSchema);
export const Story = models.Story || mongoose.model<IStory>('Story', StorySchema);
export const BlogPost = models.BlogPost || mongoose.model<IBlogPost>('BlogPost', BlogPostSchema);
export const Transaction = models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
