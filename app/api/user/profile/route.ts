import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import User from '@/model/User';
import bcrypt from 'bcryptjs';

export async function PUT(req: NextRequest) {
  await connectToDatabase();
  const authUser = getAuthUser(req);

  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { name, title, bio, email, team, role, password } = body;

    const updateData: any = { name, title, bio, email, team, role };
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updatedUser = await User.findByIdAndUpdate(
      authUser.id,
      updateData, // Update fields
      { returnDocument: 'after', runValidators: true }
    ).select('-password').lean();

    if (!updatedUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ ...updatedUser, id: updatedUser._id.toString() });
  } catch (error) {
    console.error("Profile update failed:", error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }
}
