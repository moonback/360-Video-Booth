import { useStore } from '../stores/useStore';
import QRCode from 'react-qr-code';
import { motion } from 'motion/react';
import { Home, Download, Share2 } from 'lucide-react';

export default function Result() {
  const { setView, currentCaptureId, gallery } = useStore();
  const capture = gallery.find(c => c.id === currentCaptureId);

  // In a real environment with Supabase, we would generate a public URL.
  // Here, we provide a mock URL or object URL for the QR code to scan.
  const downloadUrl = capture?.publicUrl || capture?.videoBlobUrl || 'https://example.com/download';

  const handleShare = async () => {
     if (!capture) return;
     try {
       if (navigator.share) {
         // Create a file to share using the blob directly if we have it
         if (capture.videoBlob) {
            const file = new File([capture.videoBlob], `360_booth_${capture.timestamp}.webm`, { type: capture.videoBlob.type });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({
                title: 'Ma vidéo 360',
                text: 'Regarde ma vidéo super cool faite avec la plateforme 360!',
                files: [file]
              });
              return;
            }
         }
         
         // Fallback to URL sharing
         await navigator.share({
           title: 'Ma vidéo 360',
           url: downloadUrl
         });
       } else {
         console.warn("Web Share API is not supported in this browser.");
       }
     } catch (err) {
       console.error("Error sharing:", err);
     }
  };

  if (!capture) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-[#090909]">
        <p className="text-white">Vidéo introuvable.</p>
        <button onClick={() => setView('home')} className="mt-8 px-8 py-4 bg-white text-black rounded-full">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row items-center justify-center h-full w-full bg-[#090909] p-6 gap-12">
      
      {/* Video Preview */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full md:w-1/2 max-w-lg aspect-[9/16] bg-black rounded-3xl overflow-hidden border-2 border-white/10 shadow-2xl relative"
      >
        <video 
          src={capture.videoBlobUrl} 
          autoPlay 
          loop 
          muted 
          playsInline
          className="w-full h-full object-cover"
        />
      </motion.div>

      {/* Action / QR Area */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="w-full md:w-1/3 flex flex-col items-center gap-10 bg-white/5 p-12 rounded-3xl border border-white/5"
      >
        <div className="bg-white p-6 rounded-3xl shadow-xl">
          <QRCode 
            value={downloadUrl}
            size={200}
            level="H"
            fgColor="#090909"
            bgColor="#ffffff"
          />
        </div>

        <div className="text-center space-y-4">
          <h3 className="text-3xl font-bold text-white">Votre vidéo est prête !</h3>
          <p className="text-white/60 text-lg">Scannez ce QR code avec votre téléphone pour la télécharger et la partager.</p>
        </div>

        <div className="flex flex-col gap-4 w-full">
          {/* Web Share (Airdrop/Social) */}
          <button
            onClick={handleShare}
            className="flex items-center justify-center gap-3 w-full py-5 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-500 transition-colors"
          >
            <Share2 className="w-6 h-6" />
            Partager (Airdrop, SMS, Email)
          </button>

          {/* For tablet/PC fallback download */}
          <a
            href={capture.videoBlobUrl}
            download={`360_booth_${capture.timestamp}.webm`}
            className="flex items-center justify-center gap-3 w-full py-5 rounded-full bg-white/10 text-white font-bold hover:bg-white/20 transition-colors"
          >
            <Download className="w-6 h-6" />
            Enregistrer dans l'appareil
          </a>

          <button 
            onClick={() => setView('home')}
            className="flex items-center justify-center gap-3 w-full py-5 rounded-full bg-white text-black font-bold text-xl hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] transition-all"
          >
            <Home className="w-6 h-6" />
            Nouvelle capture
          </button>
        </div>
      </motion.div>

    </div>
  );
}
