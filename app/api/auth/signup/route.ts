import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { signToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import User from '@/model/User';

export async function POST(req: NextRequest) {
  await connectToDatabase();
  try {
    const { email, password, name, team, role } = await req.json();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      team,
      role: role || 'IC'
    });

    const token = signToken({ id: user._id, role: user.role, email: user.email, team: user.team });
    return NextResponse.json({ token, user: { name: user.name, role: user.role } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
