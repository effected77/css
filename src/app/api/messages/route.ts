import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { isAdminRequest } from '@/utils/adminAuth';

export interface StoredMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  created_at: string;
  read: boolean;
}

const MESSAGES_FILE = path.join(process.cwd(), 'src', 'messages.json');

function getStoredMessages(): StoredMessage[] {
  try {
    if (!fs.existsSync(MESSAGES_FILE)) {
      fs.writeFileSync(MESSAGES_FILE, '[]', 'utf8');
      return [];
    }
    const data = fs.readFileSync(MESSAGES_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error('Error reading messages file:', err);
    return [];
  }
}

function saveStoredMessages(messages: StoredMessage[]): boolean {
  try {
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error saving messages file:', err);
    return false;
  }
}

export async function GET(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const messages = getStoredMessages();
  return NextResponse.json({
    messages,
    total: messages.length,
    unread: messages.filter((m) => !m.read).length,
  });
}

export async function PATCH(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { id, read } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Message ID is required' }, { status: 400 });
    }

    const messages = getStoredMessages();
    const index = messages.findIndex((m) => m.id === id);
    if (index === -1) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    messages[index].read = typeof read === 'boolean' ? read : true;
    saveStoredMessages(messages);

    return NextResponse.json({ success: true, message: messages[index] });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to update message' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!isAdminRequest(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Message ID is required' }, { status: 400 });
    }

    let messages = getStoredMessages();
    const initialLen = messages.length;
    messages = messages.filter((m) => m.id !== id);

    if (messages.length === initialLen) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 });
    }

    saveStoredMessages(messages);
    return NextResponse.json({ success: true, remaining: messages.length });
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Failed to delete message' },
      { status: 500 }
    );
  }
}
