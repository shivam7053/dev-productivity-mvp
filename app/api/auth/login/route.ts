import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { signToken } from '@/lib/auth';
import bcrypt from 'bcryptjs';
import User from '@/model/User';

export async function POST(req: NextRequest) {
  await connectToDatabase();
  try {
    const { email, password } = await req.json();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const token = signToken({ id: user._id, role: user.role, email: user.email, team: user.team });

    return NextResponse.json({ 
      token, 
      user: { 
        id: user._id.toString(), 
        name: user.name, 
        role: user.role, 
        team: user.team, 
        email: user.email,
        title: user.title,
        bio: user.bio,
        avatarUrl: user.avatarUrl
      } 
    });
  } catch (error) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
