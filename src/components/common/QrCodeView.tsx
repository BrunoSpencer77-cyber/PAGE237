import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Download, Printer, ShieldCheck, CheckCircle2, AlertTriangle, Lock } from 'lucide-react';
import { Invoice } from '../../types';

interface QrCodeViewProps {
  invoice: Invoice;
  size?: number;
  showDetails?: boolean;
  onClose?: () => void;
}

export const QrCodeView: React.FC<QrCodeViewProps> = ({
  invoice,
  size = 220,
  showDetails = true,
  onClose
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Generate QR payload
  const qrPayload = invoice.qrCodeData || 
    `PAGE237|${invoice.invoiceNumber}|${invoice.id}|${invoice.userId}|${invoice.professionalId || ''}|${invoice.amount}|${invoice.consumedStatus}|${invoice.createdAt}`;

  useEffect(() => {
    QRCode.toDataURL(
      qrPayload,
      {
        width: size * 2,
        margin: 2,
        color: {
          dark: '#005C3E', // Cameroonian deep emerald green
          light: '#FFFFFF'
        },
        errorCorrectionLevel: 'H'
      },
      (err, url) => {
        if (!err && url) {
          setDataUrl(url);
        }
      }
    );
  }, [qrPayload, size]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.download = `QR-Facture-${invoice.invoiceNumber}.png`;
    link.href = dataUrl;
    link.click();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(invoice.invoiceNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isConsumed = invoice.consumedStatus === 'CONSOMME';

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full mx-auto border border-slate-200 shadow-xl text-center">
      {/* Header status */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-1.5 text-left">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-[#005C3E] flex items-center justify-center">
            <QrCode className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-extrabold text-xs text-slate-900">Pass Officiel PAGE_237</h4>
            <p className="text-[10px] text-slate-500 font-mono">{invoice.invoiceNumber}</p>
          </div>
        </div>

        {/* Consumption Badge */}
        {isConsumed ? (
          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-red-100 text-red-700 border border-red-200 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            DÉJÀ CONSOMMÉ
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-[#005C3E] border border-emerald-200 flex items-center gap-1 animate-pulse">
            <CheckCircle2 className="w-3 h-3" />
            NON CONSOMMÉ • VALIDE
          </span>
        )}
      </div>

      {/* QR Code Canvas Display */}
      <div className="relative inline-block my-2 p-3.5 bg-slate-50 rounded-2xl border-2 border-dashed border-[#005C3E]/30 shadow-inner">
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={`QR Code ${invoice.invoiceNumber}`}
            style={{ width: size, height: size }}
            className={`mx-auto rounded-lg transition-all ${isConsumed ? 'grayscale opacity-60' : ''}`}
          />
        ) : (
          <div 
            style={{ width: size, height: size }} 
            className="flex items-center justify-center bg-slate-100 text-slate-400 text-xs rounded-lg"
          >
            Génération du QR Code...
          </div>
        )}

        {isConsumed && (
          <div className="absolute inset-0 m-3.5 bg-red-900/60 backdrop-blur-2xs rounded-lg flex flex-col items-center justify-center text-white p-4">
            <AlertTriangle className="w-10 h-10 mb-1 text-amber-300" />
            <p className="font-extrabold text-sm uppercase tracking-wider">Coupon Consommé</p>
            <p className="text-[10px] text-slate-200 mt-1">
              Validé le {invoice.consumedAt ? new Date(invoice.consumedAt).toLocaleDateString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'récemment'}
            </p>
          </div>
        )}
      </div>

      {/* Instruction text */}
      <div className="bg-amber-50/80 rounded-xl p-3 border border-amber-200/80 text-[11px] text-amber-900 text-left my-3 space-y-1">
        <p className="font-bold flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
          Consignes pour le client en présentiel :
        </p>
        <p className="text-amber-800 text-[10px] leading-relaxed">
          Présentez ce QR Code au vendeur à votre arrivée. Le vendeur le scannera pour certifier votre prestation. Ce code est à <strong>usage unique</strong> afin d'éviter toute double consommation.
        </p>
      </div>

      {/* Invoice details */}
      {showDetails && (
        <div className="bg-slate-50 rounded-xl p-3 text-xs text-left space-y-2 border border-slate-200 mb-4">
          <div className="flex justify-between items-center text-[11px]">
            <span className="text-slate-500">Service réservé :</span>
            <span className="font-bold text-slate-900 text-right truncate max-w-[200px]">
              {invoice.serviceName || invoice.description}
            </span>
          </div>

          {invoice.professionalName && (
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-500">Prestataire :</span>
              <span className="font-bold text-[#005C3E] text-right">
                {invoice.professionalName}
              </span>
            </div>
          )}

          {invoice.bookingDate && (
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-500">Rendez-vous :</span>
              <span className="font-semibold text-slate-800">
                {invoice.bookingDate} à {invoice.bookingTime || 'Heure convenue'}
              </span>
            </div>
          )}

          <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-200">
            <span className="text-slate-500">Montant total :</span>
            <span className="font-extrabold text-[#005C3E] text-sm">
              {invoice.amount.toLocaleString('fr-FR')} {invoice.currency}
            </span>
          </div>

          <div className="flex justify-between items-center text-[10px] text-slate-500">
            <span>Mode paiement :</span>
            <span className="font-medium text-slate-700">
              {invoice.paymentMethod || 'Orange / MTN MoMo'}
            </span>
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={handleDownload}
          className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Enregistrer QR
        </button>
        <button
          onClick={handleCopyCode}
          className="px-3 py-2 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Lock className="w-3.5 h-3.5" />
          {copied ? 'Code copié !' : 'Copier réf.'}
        </button>
      </div>

      {onClose && (
        <button
          onClick={onClose}
          className="mt-3 w-full py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
        >
          Fermer la vue QR Code
        </button>
      )}
    </div>
  );
};
