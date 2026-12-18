import { useState } from 'react';
import Icon from '../../components/ui/Icon';
import { Alert, Button } from '../../components/ui/Bits';
import { api, formatDate } from '../../services/api';

export default function VerifyCertificateForm() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const verify = async (e) => {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      setResult(await api(`/certificates/verify/${encodeURIComponent(code.trim())}`, { auth: false }));
    } catch (err) {
      setError(err.status === 404 ? 'No certificate exists with this ID. Check for typos and try again.' : err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <form onSubmit={verify} className="row" style={{ flexWrap: 'nowrap' }}>
        <div className="input-group" style={{ flex: 1 }}>
          <Icon name="shield" className="input-icon" size={17} />
          <input className="mono" placeholder="e.g. 27821C69C25A442A9E055EFE99A72784" value={code} onChange={(e) => setCode(e.target.value)} aria-label="Certificate ID" />
        </div>
        <Button type="submit" loading={busy}>Verify</Button>
      </form>
      {error && <div style={{ marginTop: 14 }}><Alert tone="danger">{error}</Alert></div>}
      {result && (
        <div className={`verify-result ${result.valid ? 'tone-success' : 'tone-danger'}`}>
          <Icon name={result.valid ? 'checkCircle' : 'alert'} size={26} />
          <div className="stack-sm">
            <strong>{result.valid ? 'This certificate is genuine' : 'This certificate failed its integrity check'}</strong>
            <span>Issued to <strong>{result.studentName}</strong> (PRN {result.prn})</span>
            <span>For “{result.eventTitle}” on {formatDate(result.issuedAt)}</span>
          </div>
        </div>
      )}
    </>
  );
}
