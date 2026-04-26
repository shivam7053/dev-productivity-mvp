import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { getAuthUser } from '@/lib/auth';
import Issue from '@/model/Issue';
import User from '@/model/User'; // Import the User model

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const user = getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json();

    // Find the issue first to check ownership/team context
    const existingIssue = await Issue.findById(id);
    if (!existingIssue) return NextResponse.json({ error: 'Issue not found' }, { status: 404 });

    // Authorization Check: 
    // 1. Admins can do anything.
    // 2. Managers can update if they are the assignee OR (ideally) if the assignee is on their team.
    //    To implement "assignee is on their team", we need to fetch the assignee's user object.
    // 3. ICs can only update their own.
    const assigneeUser = await User.findById(existingIssue.assigneeId);
    const isAuthorized = user.role === 'Admin' ||
                         (user.role === 'Manager' && assigneeUser && assigneeUser.team === user.team) ||
                         existingIssue.assigneeId === user.id;

    if (!isAuthorized) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Set timestamps for metric calculations based on status transitions
    if (body.status === 'In Progress') body.inProgressAt = new Date();
    if (body.status === 'Done') body.completedAt = new Date();

    const updatedIssue = await Issue.findByIdAndUpdate(id, body, { returnDocument: 'after' });

    if (!updatedIssue) return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    return NextResponse.json(updatedIssue);
  } catch (error) {
    console.error("Update failed:", error);
    return NextResponse.json({ error: 'Update failed' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  await connectToDatabase();
  const user = getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { id } = await params;

    // Authorization check: ICs can only delete their own issues
    const existingIssue = await Issue.findById(id);
    if (!existingIssue) return NextResponse.json({ error: 'Issue not found' }, { status: 404 });

    const assigneeUser = await User.findById(existingIssue.assigneeId);
    const isAuthorized = user.role === 'Admin' ||
                         (user.role === 'Manager' && assigneeUser && assigneeUser.team === user.team) ||
                         existingIssue.assigneeId === user.id;

    if (!isAuthorized) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const deletedIssue = await Issue.findByIdAndDelete(id);

    if (!deletedIssue) return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    return NextResponse.json({ message: 'Deleted' });
  } catch (error) {
    console.error("Delete failed:", error);
    return NextResponse.json({ error: 'Delete failed' }, { status: 400 });
  }
}