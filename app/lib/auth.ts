// Authentication System
interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  emailVerified: boolean;
  verificationToken?: string;
  tokenExpiry?: Date;
}

class AuthManager {
  private static readonly USER_KEY = 'auth_user';
  private static readonly SESSION_KEY = 'auth_session';

  // User Management
  static register(email: string, password: string, name: string): Promise<User> {
    return new Promise((resolve, reject) => {
      // Simulate API call delay
      setTimeout(() => {
        try {
          // Check if user already exists
          const existingUsers = JSON.parse(localStorage.getItem('registered_users') || '[]');
          const userExists = existingUsers.find((u: any) => u.email === email);

          if (userExists) {
            reject(new Error('User already exists with this email'));
            return;
          }

          // Generate verification token
          const verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
          const tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

          // Create new user
          const user: User = {
            id: Date.now().toString(),
            email,
            name,
            createdAt: new Date(),
            emailVerified: false,
            verificationToken,
            tokenExpiry
          };

          // Store user with password
          existingUsers.push({ ...user, password });
          localStorage.setItem('registered_users', JSON.stringify(existingUsers));

          // Send verification email (simulated)
          this.sendVerificationEmail(user);

          resolve(user);
        } catch (error) {
          reject(error);
        }
      }, 1000);
    });
  }

  static login(email: string, password: string): Promise<User> {
    return new Promise((resolve, reject) => {
      // Simulate API call delay
      setTimeout(() => {
        try {
          const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
          const user = users.find((u: any) => u.email === email && u.password === password);

          if (!user) {
            reject(new Error('Invalid email or password'));
            return;
          }

          // Check if email is verified
          if (!user.emailVerified) {
            reject(new Error('Please verify your email address before signing in. Check your email for the verification link.'));
            return;
          }

          // Create session user (without password)
          const sessionUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
            emailVerified: user.emailVerified
          };

          localStorage.setItem(this.USER_KEY, JSON.stringify(sessionUser));
          sessionStorage.setItem(this.SESSION_KEY, 'true');

          resolve(sessionUser);
        } catch (error) {
          reject(error);
        }
      }, 500);
    });
  }

  // Email Verification
  static sendVerificationEmail(user: User): void {
    // Simulate sending email
    const verificationUrl = `${window.location.origin}/verify-email?token=${user.verificationToken}`;

    // In a real app, this would send an actual email
    console.log('📧 Verification email sent to:', user.email);
    console.log('🔗 Verification URL:', verificationUrl);
    console.log('⏰ Token expires:', user.tokenExpiry);

    // Store in localStorage for demo purposes (in real app, this would be emailed)
    const pendingVerifications = JSON.parse(localStorage.getItem('pending_verifications') || '[]');
    pendingVerifications.push({
      email: user.email,
      token: user.verificationToken,
      url: verificationUrl,
      sentAt: new Date(),
      expiresAt: user.tokenExpiry
    });
    localStorage.setItem('pending_verifications', JSON.stringify(pendingVerifications));

    // Show verification link in console for demo
    setTimeout(() => {
      console.log('🎯 DEMO: Click this link to verify your email:');
      console.log(verificationUrl);
    }, 2000);
  }

  static verifyEmail(token: string): Promise<User> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
          const userIndex = users.findIndex((u: any) => u.verificationToken === token);

          if (userIndex === -1) {
            reject(new Error('Invalid verification token'));
            return;
          }

          const user = users[userIndex];

          // Check if token is expired
          if (user.tokenExpiry && new Date(user.tokenExpiry) < new Date()) {
            reject(new Error('Verification token has expired. Please request a new one.'));
            return;
          }

          // Mark email as verified
          user.emailVerified = true;
          delete user.verificationToken;
          delete user.tokenExpiry;

          // Update users array
          users[userIndex] = user;
          localStorage.setItem('registered_users', JSON.stringify(users));

          // Return user without password
          const verifiedUser = {
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
            emailVerified: true
          };

          resolve(verifiedUser);
        } catch (error) {
          reject(error);
        }
      }, 500);
    });
  }

  static resendVerificationEmail(email: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          const users = JSON.parse(localStorage.getItem('registered_users') || '[]');
          const user = users.find((u: any) => u.email === email && !u.emailVerified);

          if (!user) {
            reject(new Error('No unverified account found with this email'));
            return;
          }

          // Generate new token
          user.verificationToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
          user.tokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000);

          // Update users
          localStorage.setItem('registered_users', JSON.stringify(users));

          // Send email again
          this.sendVerificationEmail(user);

          resolve();
        } catch (error) {
          reject(error);
        }
      }, 500);
    });
  }

  static logout(): void {
    localStorage.removeItem(this.USER_KEY);
    sessionStorage.removeItem(this.SESSION_KEY);
  }

  static getCurrentUser(): User | null {
    try {
      const userStr = localStorage.getItem(this.USER_KEY);
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }

  static isAuthenticated(): boolean {
    return this.getCurrentUser() !== null && sessionStorage.getItem(this.SESSION_KEY) === 'true';
  }

  // Password Reset (Mock)
  static requestPasswordReset(email: string): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log(`Password reset requested for: ${email}`);
        resolve();
      }, 500);
    });
  }
}

export { AuthManager };
export type { User };
