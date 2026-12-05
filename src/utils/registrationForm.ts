export type RegistrationFieldType =
  | 'text'
  | 'textarea'
  | 'email'
  | 'radio'
  | 'select'
  | 'checkbox';

export interface RegistrationField {
  id: string;
  label: string;
  type: RegistrationFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
}

export const DEFAULT_REGISTRATION_FIELDS: RegistrationField[] = [
  {
    id: 'name',
    label: 'Full Name',
    type: 'text',
    required: true,
    placeholder: 'e.g. Amine BENALI',
  },
  {
    id: 'degree',
    label: 'Academic Degree / Field',
    type: 'text',
    required: true,
    placeholder: 'e.g. L2 Informatique / M1 Intelligence Artificielle',
  },
  {
    id: 'email',
    label: 'E-mail',
    type: 'email',
    required: true,
    placeholder: 'you@example.com',
  },
];

export function cloneDefaultRegistrationFields(): RegistrationField[] {
  return DEFAULT_REGISTRATION_FIELDS.map((f) => ({
    ...f,
    options: f.options ? [...f.options] : undefined,
  }));
}

export function sanitizeRegistrationFields(input: unknown): RegistrationField[] {
  if (!Array.isArray(input) || input.length === 0) {
    return cloneDefaultRegistrationFields();
  }

  const sanitized: RegistrationField[] = [];
  const seenIds = new Set<string>();
  const validTypes: RegistrationFieldType[] = ['text', 'textarea', 'email', 'radio', 'select', 'checkbox'];

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object') continue;

    const rawId = typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `field_${i + 1}`;
    const id = seenIds.has(rawId) ? `${rawId}_${i + 1}` : rawId;
    seenIds.add(id);

    const label =
      typeof raw.label === 'string' && raw.label.trim()
        ? raw.label.trim().slice(0, 120)
        : `Field ${i + 1}`;

    const type: RegistrationFieldType = validTypes.includes(raw.type as RegistrationFieldType)
      ? (raw.type as RegistrationFieldType)
      : 'text';

    const required = Boolean(raw.required);
    const placeholder =
      typeof raw.placeholder === 'string' ? raw.placeholder.trim().slice(0, 160) : '';

    let options: string[] | undefined = undefined;
    if (type === 'radio' || type === 'select' || type === 'checkbox') {
      if (Array.isArray(raw.options)) {
        options = raw.options
          .map((o) => (typeof o === 'string' ? o.trim().slice(0, 120) : ''))
          .filter(Boolean);
      } else if (type === 'radio' || type === 'select') {
        options = ['Option 1', 'Option 2'];
      }
    }

    sanitized.push({
      id,
      label,
      type,
      required,
      placeholder,
      ...(options !== undefined ? { options } : {}),
    });
  }

  return sanitized.length > 0 ? sanitized : cloneDefaultRegistrationFields();
}

export function getEventRegistrationFields(event: { registration_fields?: unknown } | null | undefined): RegistrationField[] {
  if (!event || !Array.isArray(event.registration_fields) || event.registration_fields.length === 0) {
    return cloneDefaultRegistrationFields();
  }
  return sanitizeRegistrationFields(event.registration_fields);
}

export function isEmailLabel(label: string): boolean {
  const qualifiers = new Set([
    'your', 'my', 'personal', 'contact', 'student', 'primary', 'preferred',
    'work', 'business', 'alternate', 'alternative', 'professional',
    'university', 'academic', 'address', 'id', 'optional', 'required', 'field',
  ]);
  const words = label.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  const significant = words.filter((word) => word !== 'e' && !qualifiers.has(word));
  return significant.length === 1 && (significant[0] === 'email' || significant[0] === 'mail');
}

export function isEmailRegistrationField(field: Pick<RegistrationField, 'type' | 'label'>): boolean {
  return field.type === 'email' || isEmailLabel(field.label);
}
