import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import Issue from '@/model/Issue';

export async function GET(req: NextRequest) {
  await connectToDatabase();
  const user = getAuthUser(req);
  
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Problem 2 Fix: Isolate data so ICs only see their own issues
  // Note: For a true Manager view, we should filter by team. 
  const filter = (user.role === 'Admin' || user.role === 'Manager') 
    ? {} 
    : { assigneeId: user.id };

  const issues = await Issue.find(filter);
  return NextResponse.json(issues);
}

export async function POST(req: NextRequest) {
  await connectToDatabase();
  const user = getAuthUser(req);

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const newIssue = await Issue.create({
      ...body,
      assigneeId: user.id,
    });
    return NextResponse.json(newIssue, { status: 201 });
  } catch (error) {
    console.error("Issue creation failed:", error);
    return NextResponse.json({ error: 'Invalid Request' }, { status: 400 }); // Or 500 for server error
  }
}
