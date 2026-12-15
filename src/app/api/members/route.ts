import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';
import { resolveMemberImageUrl } from '@/utils/memberImages';
import { MemberSocials, sanitizeMemberSocials } from '@/utils/memberSocials';

export const dynamic = 'force-dynamic';

interface MemberPointHistoryEntry {
  id: string;
  previous_points: number;
  new_points: number;
  delta: number;
  changed_at: string;
}

interface MemberItem {
  id: number;
  name: string;
  email: string;
  postion: string;
  description: string;
  image?: string;
  board?: 'executive' | 'normal';
  socials?: MemberSocials;
  points?: number;
  notes?: string;
  point_history?: MemberPointHistoryEntry[];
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

export async function GET(request: Request) {
  try {
    const members = readMembers();
    const adminView = isAdminRequest(request);

    if (adminView) {
      return NextResponse.json(
        members.map((m) => ({
          ...m,
          image: resolveMemberImageUrl(m.id, m.image),
          points: Number.isFinite(Number(m.points)) ? Math.round(Number(m.points)) : 0,
          notes: typeof m.notes === 'string' ? m.notes : '',
          point_history: Array.isArray(m.point_history) ? m.point_history : [],
        }))
      );
    }

    // Never expose admin-only points, notes, or point history on public endpoints
    return NextResponse.json(
      members.map(({ points: _points, notes: _notes, point_history: _ph, ...publicMember }) => ({
        ...publicMember,
        image: resolveMemberImageUrl(publicMember.id, publicMember.image),
      }))
    );
  } catch (error) {
    console.error('Error reading members:', error);
    return NextResponse.json({ error: 'Failed to load members' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const { name, email, position, postion, description, image, board, socials, points, notes } = body;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const members = readMembers();
    
    // Find highest ID
    const maxId = members.reduce((max, m) => Math.max(max, Number(m.id) || 0), 0);
    const newId = maxId + 1;

    const resolvedBoard: 'executive' | 'normal' = board === 'executive' ? 'executive' : 'normal';
    const parsedPoints = Number.isFinite(Number(points)) ? Math.round(Number(points)) : 0;
    const cleanNotes = typeof notes === 'string' ? notes.trim().slice(0, 1000) : '';

    const newMember: MemberItem = {
      id: newId,
      name,
      email: email || '',
      position: position || postion || 'CSS Member',
      postion: position || postion || 'CSS Member',
      description: description || '',
      image: resolveMemberImageUrl(newId, image),
      board: resolvedBoard,
      socials: sanitizeMemberSocials(socials),
      points: parsedPoints,
      notes: cleanNotes,
      point_history:
        parsedPoints !== 0
          ? [
              {
                id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                previous_points: 0,
                new_points: parsedPoints,
                delta: parsedPoints,
                changed_at: new Date().toISOString(),
              },
            ]
          : [],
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
