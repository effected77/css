import fs from 'fs';
import path from 'path';

export interface MembersSettings {
  members_confirmed: boolean;
}

const SETTINGS_FILE = path.join(process.cwd(), 'src', 'members-settings.json');

export function getMembersSettings(): MembersSettings {
  try {
    if (!fs.existsSync(SETTINGS_FILE)) {
      const defaults: MembersSettings = { members_confirmed: true };
      fs.writeFileSync(SETTINGS_FILE, JSON.stringify(defaults, null, 2), 'utf8');
      return defaults;
    }
    const raw = fs.readFileSync(SETTINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw || '{}');
    return {
      members_confirmed: typeof parsed.members_confirmed === 'boolean' ? parsed.members_confirmed : true,
    };
  } catch (err) {
    console.error('Error reading members settings:', err);
    return { members_confirmed: true };
  }
}

export function saveMembersSettings(settings: MembersSettings): void {
  fs.writeFileSync(
    SETTINGS_FILE,
    JSON.stringify({ members_confirmed: Boolean(settings.members_confirmed) }, null, 2),
    'utf8'
  );
}
