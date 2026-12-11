/**
 * SuccessModal
 * Modal for displaying successful operation messages
 */

import { Button } from '@/components/atoms';
import { Check } from 'lucide-react';

interface SuccessModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
}

export function SuccessModal({
  isOpen,
  title,
  message,
  onClose,
}: SuccessModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="fixed inset-0 bg-black opacity-50" />
      <div className="bg-white rounded-lg shadow-lg w-full max-w-sm relative">
        {/* Body */}
        <div className="p-6 flex flex-col gap-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-600" />
            </div>
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">{title}</h2>
            <p className="text-sm text-gray-600">{message}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 bg-gray-50 p-6 flex justify-center">
          <Button
            variant="primary"
            onClick={onClose}
          >
            Aceptar
          </Button>
        </div>
      </div>
    </div>
  );
}
