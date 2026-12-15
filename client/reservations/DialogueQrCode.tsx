import { QRCodeSVG } from 'qrcode.react';
import type { MaReservation } from '../../shared/types';
import { Dialogue } from '../ui/Dialogue';
import { afficherCode, lienRetrait } from './code-retrait';
import './DialogueQrCode.css';

export function DialogueQrCode({ reservation, onFermer }: { reservation: MaReservation; onFermer: () => void }) {
  const { livre, quantite, retrait, codeRetrait } = reservation;

  return (
    <Dialogue titre={livre.titre} onFermer={onFermer}>
      <p>
        Présentez ce code à la médiathèque {retrait.nom} pour récupérer{' '}
        {quantite > 1 ? `vos ${quantite} exemplaires` : 'votre livre'}.
      </p>
      <div className="qr">
        <QRCodeSVG value={lienRetrait(codeRetrait)} size={240} marginSize={4} title={`QR code de retrait de ${livre.titre}`} />
      </div>
      <p className="code-retrait">{afficherCode(codeRetrait)}</p>
    </Dialogue>
  );
}
