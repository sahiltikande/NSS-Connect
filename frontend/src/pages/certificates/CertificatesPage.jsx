import Icon from '../../components/ui/Icon';
import { Alert, EmptyState, Loading } from '../../components/ui/Bits';
import { useAuth } from '../../context/AuthContext';
import { useUi } from '../../context/UiContext';
import useApi from '../../hooks/useApi';
import { formatDate, fileUrl } from '../../services/api';
import VerifyCertificateForm from './VerifyCertificateForm';

export default function CertificatesPage() {
  const { isStaff, isOfficer } = useAuth();
  const ui = useUi();
  const { data, loading, error } = useApi('/certificates/me', { skip: isStaff });

  const copy = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      ui.success('Verification ID copied.');
    } catch {
      ui.info(id);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Certificates</h1>
          <p>{isStaff ? 'Verify any NSS Connect certificate.' : 'Your participation certificates. Each one can be verified online.'}</p>
        </div>
      </div>

      {!isStaff && (
        <section style={{ marginBottom: 22 }}>
          {error && <Alert tone="danger">{error}</Alert>}
          {loading ? <Loading /> : !data?.length ? (
            <div className="card"><EmptyState icon="award" title="No certificates yet">Attend an event and check out. Your program officer then issues your certificate.</EmptyState></div>
          ) : (
            <div className="cert-grid">
              {data.map((c) => (
                <article className="cert-card" key={c.certificateUuid}>
                  <div className="row" style={{ flexWrap: 'nowrap' }}>
                    <span className="cert-seal"><Icon name="award" size={22} /></span>
                    <div style={{ minWidth: 0 }}>
                      <strong>{c.eventTitle}</strong>
                      <div className="muted small">Issued {formatDate(c.issuedAt)}</div>
                    </div>
                  </div>
                  <div className="mono muted" style={{ wordBreak: 'break-all' }}>ID: {c.certificateUuid}</div>
                  <div className="row">
                    <a className="btn btn-sm" href={fileUrl(c.pdfUrl)} target="_blank" rel="noreferrer"><Icon name="download" size={15} /> Download PDF</a>
                    <button type="button" className="btn btn-sm btn-secondary" onClick={() => copy(c.certificateUuid)}><Icon name="copy" size={15} /> Copy ID</button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="card">
        <div className="card-header"><div><h3>Verify a certificate</h3><p>Enter the Verification ID printed at the bottom of the certificate.</p></div></div>
        <VerifyCertificateForm />
        {isOfficer && <p className="muted small" style={{ marginTop: 14 }}><Icon name="info" size={14} /> To issue a certificate, open an event, go to <strong>Volunteers</strong> and click <strong>Issue certificate</strong> next to a volunteer who checked out.</p>}
      </section>
    </>
  );
}
