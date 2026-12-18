import { useEffect, useState } from 'react';
import Icon from '../../components/ui/Icon';
import { Alert, Button } from '../../components/ui/Bits';
import { Field, IconInput, PasswordInput } from '../../components/ui/Field';
import { useAuth } from '../../context/AuthContext';
import { api, ACADEMIC_YEARS, BLOOD_GROUPS } from '../../services/api';

const STEPS = ['Account', 'College details', 'Contact & safety'];
const EMPTY = {
  firstName: '', lastName: '', email: '', password: '', confirmPassword: '',
  prn: '', rollNumber: '', departmentId: '', academicYear: '',
  contactNumber: '', bloodGroup: '', emergencyContactName: '', emergencyContactPhone: '', skills: '',
};
const PHONE = /^[0-9+\-\s]{7,15}$/;

function validate(step, f) {
  const e = {};
  if (step === 0) {
    if (!f.firstName.trim()) e.firstName = 'Enter your first name.';
    if (!f.lastName.trim()) e.lastName = 'Enter your last name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) e.email = 'Enter a valid email address.';
    if (f.password.length < 8 || f.password.length > 32) e.password = 'Use 8 to 32 characters.';
    if (f.confirmPassword !== f.password) e.confirmPassword = 'Passwords do not match.';
  } else if (step === 1) {
    if (!f.prn.trim()) e.prn = 'Enter your PRN.';
    if (!f.rollNumber.trim()) e.rollNumber = 'Enter your roll number.';
    if (!f.departmentId) e.departmentId = 'Choose your department.';
    if (!f.academicYear) e.academicYear = 'Choose your year.';
  } else {
    if (!PHONE.test(f.contactNumber.trim())) e.contactNumber = 'Enter a valid phone number.';
    if (!f.bloodGroup) e.bloodGroup = 'Choose your blood group.';
    if (!f.emergencyContactName.trim()) e.emergencyContactName = 'Enter a name.';
    if (!PHONE.test(f.emergencyContactPhone.trim())) e.emergencyContactPhone = 'Enter a valid phone number.';
  }
  return e;
}

export default function SignupWizard({ onBack, onDone }) {
  const { login } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [departments, setDepartments] = useState([]);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    api('/departments', { auth: false }).then(setDepartments).catch(() => setDepartments([]));
  }, []);

  const set = (name) => (e) => {
    setForm({ ...form, [name]: e.target.value });
    if (errors[name]) setErrors({ ...errors, [name]: undefined });
  };
  const err = (name) => errors[name];
  const inv = (name) => (errors[name] ? 'true' : undefined);

  const next = async (e) => {
    e.preventDefault();
    const found = validate(step, form);
    setErrors(found);
    if (Object.keys(found).length) return;
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    setServerError('');
    try {
      const { confirmPassword, ...body } = form;
      await api('/auth/register', {
        method: 'POST', auth: false,
        body: { ...body, email: body.email.trim(), departmentId: Number(body.departmentId) },
      });
      await login({ email: form.email.trim(), password: form.password, portal: 'VOLUNTEER', remember: true });
      onDone?.();
    } catch (ex) {
      setServerError(ex.message);
      if (/email/i.test(ex.message)) setStep(0);
      else if (/PRN/i.test(ex.message)) setStep(1);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="back-link" onClick={step === 0 ? onBack : () => setStep(step - 1)}>
        <Icon name="arrowLeft" size={16} /> {step === 0 ? 'Back to sign in' : 'Previous step'}
      </button>
      <div className="heading">
        <span className="role-chip tone-danger"><span className="rc-icon"><Icon name="heart" size={15} /></span>Volunteer sign-up</span>
        <h2 style={{ marginTop: 14 }}>Create your volunteer account</h2>
        <p>Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
      </div>

      <div className="steps" aria-hidden="true">
        {STEPS.map((label, i) => (
          <div key={label} className={`step ${i < step ? 'done' : ''} ${i === step ? 'current' : ''}`}>
            <div className="bar" />
            <span className="step-label">{label}</span>
          </div>
        ))}
      </div>

      <form onSubmit={next} noValidate className="stack">
        {serverError && <Alert tone="danger">{serverError}</Alert>}

        {step === 0 && (
          <div className="grid-2">
            <Field label="First name" required error={err('firstName')}>
              <input value={form.firstName} onChange={set('firstName')} autoComplete="given-name" aria-invalid={inv('firstName')} autoFocus />
            </Field>
            <Field label="Last name" required error={err('lastName')}>
              <input value={form.lastName} onChange={set('lastName')} autoComplete="family-name" aria-invalid={inv('lastName')} />
            </Field>
            <Field label="Email address" required error={err('email')} className="span-2" hint="Use your college email if you have one.">
              <IconInput icon="mail" type="email" value={form.email} onChange={set('email')} autoComplete="email" aria-invalid={inv('email')} />
            </Field>
            <Field label="Password" required error={err('password')}>
              <PasswordInput showStrength value={form.password} onChange={set('password')} autoComplete="new-password" aria-invalid={inv('password')} maxLength={32} />
            </Field>
            <Field label="Confirm password" required error={err('confirmPassword')}>
              <PasswordInput value={form.confirmPassword} onChange={set('confirmPassword')} autoComplete="new-password" aria-invalid={inv('confirmPassword')} maxLength={32} />
            </Field>
          </div>
        )}

        {step === 1 && (
          <div className="grid-2">
            <Field label="PRN (Permanent Registration No.)" required error={err('prn')}>
              <input value={form.prn} onChange={set('prn')} maxLength={20} aria-invalid={inv('prn')} autoFocus />
            </Field>
            <Field label="Roll number" required error={err('rollNumber')}>
              <input value={form.rollNumber} onChange={set('rollNumber')} maxLength={15} aria-invalid={inv('rollNumber')} />
            </Field>
            <Field label="Department" required error={err('departmentId')}>
              <select value={form.departmentId} onChange={set('departmentId')} aria-invalid={inv('departmentId')}>
                <option value="">Select department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Academic year" required error={err('academicYear')}>
              <select value={form.academicYear} onChange={set('academicYear')} aria-invalid={inv('academicYear')}>
                <option value="">Select year</option>
                {ACADEMIC_YEARS.map((y) => <option key={y.value} value={y.value}>{y.label}</option>)}
              </select>
            </Field>
          </div>
        )}

        {step === 2 && (
          <div className="grid-2">
            <Field label="Mobile number" required error={err('contactNumber')}>
              <input type="tel" value={form.contactNumber} onChange={set('contactNumber')} maxLength={15} autoComplete="tel" aria-invalid={inv('contactNumber')} autoFocus />
            </Field>
            <Field label="Blood group" required error={err('bloodGroup')}>
              <select value={form.bloodGroup} onChange={set('bloodGroup')} aria-invalid={inv('bloodGroup')}>
                <option value="">Select</option>
                {BLOOD_GROUPS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </Field>
            <Field label="Emergency contact name" required error={err('emergencyContactName')}>
              <input value={form.emergencyContactName} onChange={set('emergencyContactName')} maxLength={100} aria-invalid={inv('emergencyContactName')} />
            </Field>
            <Field label="Emergency contact phone" required error={err('emergencyContactPhone')}>
              <input type="tel" value={form.emergencyContactPhone} onChange={set('emergencyContactPhone')} maxLength={15} aria-invalid={inv('emergencyContactPhone')} />
            </Field>
            <Field label="Skills" className="span-2" hint="Optional, e.g. First aid, Photography, Public speaking">
              <input value={form.skills} onChange={set('skills')} />
            </Field>
          </div>
        )}

        <div className="row between">
          <span className="muted small">Fields marked <span style={{ color: 'var(--danger)' }}>*</span> are required.</span>
          <Button type="submit" className="btn-lg" loading={busy} icon={step === STEPS.length - 1 ? 'check' : undefined}>
            {step === STEPS.length - 1 ? (busy ? 'Creating account…' : 'Create account') : 'Continue'}
            {step < STEPS.length - 1 && <Icon name="arrowRight" size={16} />}
          </Button>
        </div>
      </form>
    </>
  );
}
