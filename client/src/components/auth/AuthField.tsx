import { authStyles } from './authStyles';

interface AuthFieldProps {
  label: string;
  name: string;
  type?: 'text' | 'email' | 'password';
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  required?: boolean;
  maxLength?: number;
  hint?: string;
}

/** A labelled text input used by the sign-in forms. Reports its value, not the DOM event. */
export function AuthField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  autoComplete,
  required = false,
  maxLength,
  hint,
}: AuthFieldProps) {
  return (
    <label name={`auth-field-${name}`} style={authStyles.field}>
      <span style={authStyles.label}>{label}</span>
      <input
        type={type}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        style={authStyles.input}
      />
      {hint && <span style={authStyles.hint}>{hint}</span>}
    </label>
  );
}
