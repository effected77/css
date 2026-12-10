import fs from 'fs';
import path from 'path';

export interface RecruitmentApplication {
  id: string;
  full_name: string;
  degree: string;
  email: string;
  phone?: string;
  bio?: string;
  interests?: string;
  motivation?: string;
  portfolio?: string;
  created_at: string;
  status?: 'pending' | 'accepted' | 'declined' | 'active' | 'history';
  reviewed_at?: string;
  member_id?: number;
}

export interface RecruitmentSettings {
  is_open: boolean;
  applications: RecruitmentApplication[];
}

const RECRUITMENT_FILE = path.join(process.cwd(), 'src', 'recruitment.json');

export function getRecruitmentData(): RecruitmentSettings {
  try {
    if (!fs.existsSync(RECRUITMENT_FILE)) {
      const initial: RecruitmentSettings = { is_open: true, applications: [] };
      fs.writeFileSync(RECRUITMENT_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const data = fs.readFileSync(RECRUITMENT_FILE, 'utf8');
    const parsed = JSON.parse(data || '{}');
    return {
      is_open: parsed.is_open ?? true,
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
    };
  } catch (err) {
    console.error('Error reading recruitment.json:', err);
    return { is_open: true, applications: [] };
  }
}

export function saveRecruitmentData(data: RecruitmentSettings): boolean {
  try {
    fs.writeFileSync(RECRUITMENT_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing recruitment.json:', err);
    return false;
  }
}
