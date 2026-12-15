import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';
import { removeExistingMemberImages } from '@/utils/memberImages';
import { deleteLocalAssetUrl, stripUrlQuery } from '@/utils/mediaCleanup';
import { sanitizeMemberSocials } from '@/utils/memberSocials';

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

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const memberId = parseInt(id);
    const body = await request.json();

    const members = readMembers();
    const index = members.findIndex(m => m.id === memberId);

    if (index === -1) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    const current = members[index];
    const resolvedPosition =
      body.position !== undefined
        ? body.position
        : body.postion !== undefined
        ? body.postion
        : current.position || current.postion || 'CSS Member';

    const resolvedBoard: 'executive' | 'normal' =
      body.board === 'executive' || body.board === 'normal'
        ? body.board
        : current.board === 'executive' || current.board === 'normal'
        ? current.board
        : memberId <= 4
        ? 'executive'
        : 'normal';

    const previousPoints = Number.isFinite(Number(current.points)) ? Math.round(Number(current.points)) : 0;
    const resolvedPoints =
      body.points !== undefined && body.points !== '' && Number.isFinite(Number(body.points))
        ? Math.round(Number(body.points))
        : previousPoints;

    const existingHistory = Array.isArray(current.point_history) ? current.point_history : [];
    const updatedHistory =
      resolvedPoints !== previousPoints
        ? [
            {
              id: `ph_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              previous_points: previousPoints,
              new_points: resolvedPoints,
              delta: resolvedPoints - previousPoints,
              changed_at: new Date().toISOString(),
            },
            ...existingHistory,
          ].slice(0, 100)
        : existingHistory;

    const resolvedNotes =
      body.notes !== undefined
        ? String(body.notes).trim().slice(0, 1000)
        : typeof current.notes === 'string'
        ? current.notes
        : '';

    const updatedMember = {
      ...current,
      name: body.name !== undefined ? body.name : current.name,
      email: body.email !== undefined ? body.email : current.email,
      position: resolvedPosition,
      postion: resolvedPosition,
      description: body.description !== undefined ? body.description : current.description,
      image: body.image !== undefined ? body.image : current.image,
      board: resolvedBoard,
      socials: body.socials !== undefined ? sanitizeMemberSocials(body.socials) : current.socials,
      points: resolvedPoints,
      notes: resolvedNotes,
      point_history: updatedHistory,
    };

    members[index] = updatedMember;
    saveMembers(members);

    if (body.image !== undefined) {
      const nextImg = typeof body.image === 'string' ? body.image.trim() : '';
      const prevImg = typeof current.image === 'string' ? current.image.trim() : '';
      if (!nextImg) {
        removeExistingMemberImages(String(memberId));
        if (prevImg) deleteLocalAssetUrl(prevImg);
      } else if (prevImg && stripUrlQuery(prevImg) !== stripUrlQuery(nextImg)) {
        deleteLocalAssetUrl(prevImg);
      }
    }

    return NextResponse.json({
      success: true,
      member: updatedMember,
    });
  } catch (error) {
    console.error('Error updating member:', error);
    return NextResponse.json({ error: 'Failed to update member' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const memberId = parseInt(id);

    const members = readMembers();
    const index = members.findIndex(m => m.id === memberId);

    if (index === -1) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 });
    }

    const removed = members.splice(index, 1);
    saveMembers(members);

    removeExistingMemberImages(String(memberId));
    if (removed[0]?.image) {
      deleteLocalAssetUrl(removed[0].image);
    }

    return NextResponse.json({
      success: true,
      message: 'Member removed successfully',
      member: removed[0],
    });
  } catch (error) {
    console.error('Error deleting member:', error);
    return NextResponse.json({ error: 'Failed to delete member' }, { status: 500 });
  }
}
