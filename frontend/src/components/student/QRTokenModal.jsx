import { X, QrCode, CheckCircle, Clock, MapPin, Building } from 'lucide-react';

const QRTokenModal = ({ token, onClose }) => {
  if (!token) return null;

  const qrData = JSON.stringify({
    tokenId: token._id,
    tokenNumber: token.tokenNumber,
    service: token.serviceId?.name || 'Campus Service',
    date: token.createdAt
  });

  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrData)}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center relative animate-in fade-in zoom-in duration-200">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-3">
          <QrCode className="w-6 h-6" />
        </div>

        <h3 className="text-xl font-bold text-gray-900">Digital Queue Pass</h3>
        <p className="text-xs text-gray-500 mb-4">Show this QR code at the service counter</p>

        {/* QR Code Card */}
        <div className="bg-gradient-to-b from-blue-50 to-gray-50 p-6 rounded-xl border border-blue-100 flex flex-col items-center mb-4">
          <div className="bg-white p-3 rounded-lg shadow-sm mb-3">
            <img 
              src={qrUrl} 
              alt={`QR Code for ${token.tokenNumber}`} 
              className="w-44 h-44 object-contain"
            />
          </div>

          <div className="text-3xl font-black text-blue-700 tracking-wider">
            {token.tokenNumber}
          </div>

          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mt-2 bg-blue-100 text-blue-800">
            Priority: {token.priority || 'Normal'}
          </div>
        </div>

        <div className="space-y-2 text-left text-sm bg-gray-50 p-3 rounded-lg text-gray-600 mb-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center text-xs text-gray-500">
              <Building className="w-3.5 h-3.5 mr-1" /> Service
            </span>
            <span className="font-semibold text-gray-800">{token.serviceId?.name || 'Campus Service'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center text-xs text-gray-500">
              <MapPin className="w-3.5 h-3.5 mr-1" /> Location
            </span>
            <span className="font-medium text-gray-700">{token.serviceId?.location || 'Main Campus'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="flex items-center text-xs text-gray-500">
              <Clock className="w-3.5 h-3.5 mr-1" /> Issued
            </span>
            <span className="font-medium text-gray-700">
              {new Date(token.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition"
        >
          Close Pass
        </button>
      </div>
    </div>
  );
};

export default QRTokenModal;
