import { NextRequest, NextResponse } from 'next/server';
import {
  userRepository,
  UserCreatePayload,
} from '../../../repositories/userRepository';

export async function GET() {
  try {
    const users = await userRepository.getAllUsers();
    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, passwordHash, phone, role } = body;

    if (!firstName || !lastName || !email || !passwordHash) {
      return NextResponse.json(
        { error: 'firstName, lastName, email, and passwordHash are required' },
        { status: 400 }
      );
    }

    const payload: UserCreatePayload = {
      firstName,
      lastName,
      email,
      passwordHash,
      phone,
      role,
    };

    const user = await userRepository.createUser(payload);

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}
