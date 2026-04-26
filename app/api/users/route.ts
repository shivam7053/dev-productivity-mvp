import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import User from '@/model/User';

export async function GET(req: NextRequest) {
  await connectToDatabase();
  const authUser = getAuthUser(req);

  if (!authUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    let filter: any = {};

    // Managers can only see users on their own team
    if (authUser.role === 'Manager') {
      filter = { team: authUser.team };
    }
    // Admins can see all users (filter remains {})

    const users = await User.find(filter).select('-password'); // Exclude passwords
    return NextResponse.json(users);
  } catch (error) {
    console.error("Failed to fetch users:", error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}