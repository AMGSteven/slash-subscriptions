// Simple in-memory user storage for development
// In production, this should be replaced with a proper database
const bcrypt = require('bcryptjs');

class UserModel {
  constructor() {
    this.users = new Map(); // In-memory storage
    this.nextId = 1;
  }

  async create(userData) {
    const { email, password, firstName, lastName } = userData;
    
    // Check if user already exists
    if (this.findByEmail(email)) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = {
      id: this.nextId++,
      email: email.toLowerCase(),
      password: hashedPassword,
      firstName,
      lastName,
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
      profile: {
        preferences: {
          theme: 'system',
          notifications: {
            email: true,
            browser: true,
            renewalReminders: true,
            budgetAlerts: true
          },
          budget: {
            monthlyLimit: 200,
            alertThreshold: 80
          }
        }
      },
      plaidTokens: [] // Store connected bank tokens
    };

    this.users.set(user.id, user);
    console.log(`✅ User created: ${email} (ID: ${user.id})`);
    
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  findByEmail(email) {
    for (const user of this.users.values()) {
      if (user.email === email.toLowerCase()) {
        const { password: _, ...userWithoutPassword } = user;
        return userWithoutPassword;
      }
    }
    return null;
  }

  findById(id) {
    const user = this.users.get(parseInt(id));
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  }

  async validatePassword(email, password) {
    for (const user of this.users.values()) {
      if (user.email === email.toLowerCase()) {
        const isValid = await bcrypt.compare(password, user.password);
        if (isValid) {
          // Update last login
          user.lastLoginAt = new Date().toISOString();
          const { password: _, ...userWithoutPassword } = user;
          return userWithoutPassword;
        }
      }
    }
    return null;
  }

  updateProfile(userId, profileData) {
    const user = this.users.get(parseInt(userId));
    if (user) {
      user.profile = { ...user.profile, ...profileData };
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  }

  addPlaidToken(userId, accessToken, itemId) {
    const user = this.users.get(parseInt(userId));
    if (user) {
      user.plaidTokens.push({
        accessToken,
        itemId,
        connectedAt: new Date().toISOString()
      });
      return true;
    }
    return false;
  }

  getPlaidTokens(userId) {
    const user = this.users.get(parseInt(userId));
    return user ? user.plaidTokens : [];
  }

  // For debugging/development
  getAllUsers() {
    return Array.from(this.users.values()).map(user => {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }
}

module.exports = new UserModel();
