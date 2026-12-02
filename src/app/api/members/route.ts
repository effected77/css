import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';

export const dynamic = 'force-dynamic';

interface MemberItem {
  id: number;
  name: string;
  email: string;
  postion: string;
  description: string;
  image?: string;
  board?: 'executive' | 'normal';
  [key: string]: any;
}

function getMembresPaths() {
  const p1 = path.join(process.cwd(), 'src', 'membres.json');
  const p2 = path.join(process.cwd(), 'src', 'data', 'membres.json');
  return [p1, p2];
}

function readMembers(): MemberItem[] {
  const [p1, p2] = getMembresPaths();
  let targetPath = fs.existsSync(p1) ? p1 : p2;
  if (!fs.existsSync(targetPath)) return [];
  const content = fs.readFileSync(targetPath, 'utf8');
  return JSON.parse(content);
}

function saveMembers(members: MemberItem[]) {
  const paths = getMembresPaths();
  const jsonStr = JSON.stringify(members, null, 2);
  paths.forEach(p => {
    try {
      const dir = path.dirname(p);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(p, jsonStr, 'utf8');
    } catch (e) {
      console.error('Error saving members file to', p, e);
    }
  });
}

export async function GET() {
  try {
    const members = readMembers();
    return NextResponse.json(members);
  } catch (error) {
    console.error('Error reading members:', error);
    return NextResponse.json({ error: 'Failed to load members' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const { name, email, position, postion, description, image, board } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const members = readMembers();
    
    // Find highest ID
    const maxId = members.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0);
    const newId = maxId + 1;

    const resolvedBoard: 'executive' | 'normal' = board === 'executive' ? 'executive' : 'normal';

    const newMember: MemberItem = {
      id: newId,
      name,
      email: email || '',
      position: position || postion || 'CSS Member',
      postion: position || postion || 'CSS Member',
      description: description || '',
      image: image || `/images/members/${newId}.jpg`,
      board: resolvedBoard,
    };

    members.push(newMember);
    saveMembers(members);

    return NextResponse.json({
      success: true,
      member: newMember,
    });
  } catch (error) {
    console.error('Error adding member:', error);
    return NextResponse.json({ error: 'Failed to add member' }, { status: 500 });
  }
}
