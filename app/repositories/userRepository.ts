import { prisma } from '../lib/prisma';
import type { UserRole } from '../generated/prisma/enums';
import bcrypt from 'bcrypt';

export type UserCreatePayload = {
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phone?: string;
  role?: UserRole;
};

export type UserAuthPayload = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

class UserRepository {
  async getAllUsers() {
    return prisma.user.findMany({
      include: {
        addresses: true,
        orders: true,
      },
    });
  }

  async getUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async createUser(data: UserCreatePayload) {
    return prisma.user.create({
      data,
    });
  }

  async createUserWithAuth(data: UserAuthPayload) {
    // Check if user already exists
    const existingUser = await this.getUserByEmail(data.email);
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    return prisma.user.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        passwordHash,
      },
    });
  }

  async verifyPassword(email: string, password: string) {
    const user = await this.getUserByEmail(email);
    if (!user) {
      throw new Error('User not found');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid password');
    }

    return user;
  }
}

export const userRepository = new UserRepository();
