import Modal from '../../components/ui/Modal';
import VerifyCertificateForm from './VerifyCertificateForm';

export default function VerifyCertificateModal({ onClose }) {
  return (
    <Modal title="Verify a certificate" subtitle="Enter the Verification ID printed on the certificate." onClose={onClose}>
      <VerifyCertificateForm />
    </Modal>
  );
}
