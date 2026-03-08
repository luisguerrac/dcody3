import React, { useState, useEffect } from "react";
import { FacebookIcon, InstagramIcon, TikTokIcon, XIcon } from "./icons";
import { Copy, Download } from "lucide-react";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic: string;
  onConfirmDownload: () => void;
}

const ShareModal: React.FC<ShareModalProps> = ({
  isOpen,
  onClose,
  topic,
  onConfirmDownload,
}) => {
  const [hasShared, setHasShared] = useState(false);
  const [promoText, setPromoText] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (topic) {
      setPromoText(
        `¡Acabo de crear una simulación interactiva sobre "${topic}" con DIDACTILY cody! Puedes crear la tuya y aprender de forma visual. #SimulacionIA #EducacionInteractiva #ProyectoGemini`,
      );
    }
  }, [topic]);

  useEffect(() => {
    if (!isOpen) {
      // Reset state when modal closes
      setTimeout(() => {
        setHasShared(false);
        setCopied(false);
      }, 300); // Delay to allow for closing animation
    }
  }, [isOpen]);

  const handleShareClick = () => {
    setHasShared(true);
  };

  const handleCopy = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setHasShared(true); // Copying also counts as a share action
    setTimeout(() => setCopied(false), 2000);
  };

  const shareUrl =
    "https://aistudio.google.com/app/project/b525a773-14e2-4f6c-9a4f-bb49b42247b9";

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 max-w-lg w-full transform transition-all duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800">
            ¡Comparte para Descargar!
          </h2>
          <p className="mt-2 text-slate-600">
            {hasShared
              ? "¡Gracias por compartir! Tu descarga está lista."
              : "Para descargar tu simulación, primero compártela en tus redes. ¡Ayúdanos a que más gente conozca esta herramienta!"}
          </p>
        </div>

        {!hasShared && (
          <div className="mt-6">
            <div className="bg-slate-100 p-4 rounded-lg">
              <p className="text-sm text-slate-700 font-medium">{promoText}</p>
            </div>
            <div className="mt-4 grid grid-cols-2 lg:grid-cols-5 gap-3">
              <button
                onClick={() => handleCopy(promoText)}
                className="col-span-2 lg:col-span-1 flex items-center justify-center gap-2 w-full bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold py-2 px-3 rounded-lg transition-colors"
              >
                <Copy className="w-5 h-5" />
                <span>{copied ? "¡Copiado!" : "Copiar"}</span>
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(promoText)}&url=${encodeURIComponent(shareUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleShareClick}
                className="flex items-center justify-center gap-2 w-full bg-black hover:bg-gray-800 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
              >
                <XIcon className="w-5 h-5" />
                <span>X</span>
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(promoText)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleShareClick}
                className="flex items-center justify-center gap-2 w-full bg-[#1877F2] hover:bg-[#166fe5] text-white font-semibold py-2 px-3 rounded-lg transition-colors"
              >
                <FacebookIcon className="w-5 h-5" />
                <span>Facebook</span>
              </a>
              <button
                title="Copia el texto para compartir en Instagram"
                onClick={() => handleCopy(promoText)}
                className="flex items-center justify-center gap-2 w-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white font-semibold py-2 px-3 rounded-lg transition-all hover:opacity-90"
              >
                <InstagramIcon className="w-5 h-5" />
                <span>Instagram</span>
              </button>
              <button
                title="Copia el texto para compartir en TikTok"
                onClick={() => handleCopy(promoText)}
                className="flex items-center justify-center gap-2 w-full bg-black hover:bg-gray-800 text-white font-semibold py-2 px-3 rounded-lg transition-colors"
              >
                <TikTokIcon className="w-5 h-5" />
                <span>TikTok</span>
              </button>
            </div>
            <p className="text-xs text-center mt-3 text-slate-500">
              Para Instagram y TikTok: copia el texto y pégalo en tu
              publicación.
            </p>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center">
          <button
            onClick={onConfirmDownload}
            disabled={!hasShared}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white bg-green-600 rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300"
          >
            <Download className="w-5 h-5" />
            Descargar Simulación
          </button>

          <button
            onClick={onClose}
            className="mt-4 text-sm text-slate-600 hover:text-slate-800"
          >
            {hasShared ? "Cerrar" : "No, gracias"}
          </button>
        </div>
      </div>
    </div>
  );
};
export default ShareModal;
