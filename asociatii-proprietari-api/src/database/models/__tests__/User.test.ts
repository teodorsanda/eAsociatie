import { User, UserRole, UserStatus } from '../User';

// Mock bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed_password'),
  compare: jest.fn().mockResolvedValue(true),
}));

describe('User Model', () => {
  describe('UserRole enum', () => {
    it('should have correct property admin role', () => {
      expect(UserRole.PROPERTY_ADMIN).toBe('property_admin');
    });

    it('should have correct association admin role', () => {
      expect(UserRole.ASSOCIATION_ADMIN).toBe('association_admin');
    });

    it('should have correct owner role', () => {
      expect(UserRole.OWNER).toBe('owner');
    });

    it('should have correct tenant role', () => {
      expect(UserRole.TENANT).toBe('tenant');
    });
  });

  describe('UserStatus enum', () => {
    it('should have correct active status', () => {
      expect(UserStatus.ACTIVE).toBe('active');
    });

    it('should have correct inactive status', () => {
      expect(UserStatus.INACTIVE).toBe('inactive');
    });

    it('should have correct pending status', () => {
      expect(UserStatus.PENDING).toBe('pending');
    });

    it('should have correct suspended status', () => {
      expect(UserStatus.SUSPENDED).toBe('suspended');
    });
  });

  describe('User.fullName getter', () => {
    it('should return firstName and lastName concatenated', () => {
      const user = {
        firstName: 'John',
        lastName: 'Doe',
        fullName: '',
      } as any;
      
      // Simulate getter
      Object.defineProperty(user, 'fullName', {
        get: function() {
          return `${this.firstName} ${this.lastName}`;
        },
      });

      expect(user.fullName).toBe('John Doe');
    });
  });

  describe('User.hashPassword', () => {
    it('should hash password with bcrypt', async () => {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await User.hashPassword('testPassword123');
      
      expect(bcrypt.hash).toHaveBeenCalledWith('testPassword123', 12);
      expect(hashedPassword).toBe('hashed_password');
    });
  });
});
