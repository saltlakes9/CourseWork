import { NextRequest, NextResponse } from 'next/server';
import { userRepository } from '../../../repositories/userRepository';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Verify credentials against database
    const user = await userRepository.verifyPassword(email, password);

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
    const message = error instanceof Error ? error.message : 'Login failed';
    const status =
      message === 'User not found' || message === 'Invalid password'
        ? 401
        : 500;

    return NextResponse.json({ message }, { status });
  }
}
