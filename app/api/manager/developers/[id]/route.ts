import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import User from '@/model/User';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const authUser = getAuthUser(req);

  if (!authUser || (authUser.role !== 'Manager' && authUser.role !== 'Admin')) {
    return NextResponse.json({ error: 'Unauthorized: Manager access required' }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!id) return NextResponse.json({ error: 'Missing user ID' }, { status: 400 });

    const body = await req.json();
    console.log("MANAGER_UPDATE_REQUEST:", { id, body });
    const { name, title, team, role, bio, throughput, cycleTime, leadTime } = body;

    if (!name || !team) {
      return NextResponse.json({ error: 'Name and Team are required' }, { status: 400 });
    }

    // Security Check: Managers can only edit people on their own team
    const targetUser = await User.findById(id);
    if (!targetUser) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    if (authUser.role === 'Manager' && targetUser.team !== authUser.team) {
      return NextResponse.json({ error: 'Forbidden: You can only edit members of your own team' }, { status: 403 });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, title, team, role, bio, throughput, cycleTime, leadTime }, // Update fields
      { returnDocument: 'after', runValidators: true }
    ).select('-password').lean();

    if (!updatedUser) {
      console.error("USER_NOT_FOUND_IN_DB:", id);
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const responseData = { ...updatedUser, id: updatedUser._id.toString() };
    console.log("MANAGER_UPDATE_SUCCESS:", responseData);
    return NextResponse.json(responseData);
  } catch (error) {
    console.error("Manager update failed:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
