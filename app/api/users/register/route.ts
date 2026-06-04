import { NextRequest, NextResponse } from 'next/server';
import { userRepository } from '../../../repositories/userRepository';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { message: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { message: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    // Split name into firstName and lastName
    const nameParts = name.trim().split(/\s+/);
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || firstName;

    // Create user with hashed password and check for duplicates
    const user = await userRepository.createUserWithAuth({
      firstName,
      lastName,
      email,
      password,
    });

    // Return user info (without password hash)
    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: `${user.firstName} ${user.lastName}`,
      },
      success: true,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Registration failed';
    const status = message === 'Email already registered' ? 409 : 500;

    return NextResponse.json({ message }, { status });
  }
}
