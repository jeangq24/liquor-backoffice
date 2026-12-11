/**
 * BrandFormModal
 * Modal for creating and editing brands (BO-12)
 * Features:
 * - Create and edit modes
 * - Form validation
 * - Loading and error states
 * - Confirmation and cancel actions
 */

import { useEffect, useState } from 'react';
import { Button, Input } from '@/components/atoms';
import { TextArea } from '@/components/atoms/TextArea';
import { X, Package } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import type { Brand } from '@/types';

interface BrandFormData {
  name: string;
  slug: string;
  description: string | null;
  logoPath: string | null;
}

interface BrandFormErrors {
  name?: string;
  slug?: string;
  description?: string;
  logoPath?: string;
}

interface BrandFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  brand?: Brand | null;
  loading?: boolean;
  error?: string | null;
  onConfirm: (data: BrandFormData) => void;
  onCancel: () => void;
}

const slugify = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

export function BrandFormModal({
  isOpen,
  mode,
  brand,
  loading = false,
  error = null,
  onConfirm,
  onCancel,
}: BrandFormModalProps) {
  const toast = useToast();
  const [formData, setFormData] = useState<BrandFormData>({
    name: '',
    slug: '',
    description: null,
    logoPath: null,
  });

  const [errors, setErrors] = useState<BrandFormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [autoSlug, setAutoSlug] = useState(mode === 'create');
  const [lastError, setLastError] = useState<string | null>(null);

  useEffect(() => {
    if (error && error !== lastError) {
      toast.error({
        title: 'Error',
        message: error,
      });
      setLastError(error);
    }
  }, [error, lastError, toast]);

  useEffect(() => {
    if (mode === 'edit' && brand) {
      setFormData({
        name: brand.name,
        slug: brand.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, ''),
        description: brand.description || null,
        logoPath: null,
      });
      setAutoSlug(false);
    } else if (mode === 'create') {
      setFormData({
        name: '',
        slug: '',
        description: null,
        logoPath: null,
      });
      setAutoSlug(true);
    }
    setErrors({});
    setTouched({});
    setLastError(null);
  }, [isOpen, mode, brand]);

  const validateForm = (): boolean => {
    const newErrors: BrandFormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'El nombre es requerido';
    } else if (formData.name.length < 1 || formData.name.length > 120) {
      newErrors.name = 'El nombre debe tener entre 1 y 120 caracteres';
    }

    if (!formData.slug.trim()) {
      newErrors.slug = 'El slug es requerido';
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(formData.slug)) {
      newErrors.slug = 'El slug debe contener solo minúsculas, números y guiones';
    } else if (formData.slug.length > 140) {
      newErrors.slug = 'El slug no puede exceder 140 caracteres';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'La descripción no puede exceder 500 caracteres';
    }

    setErrors(newErrors);
    
    if (Object.keys(newErrors).length > 0) {
      toast.warning({
        title: 'Validación requerida',
        message: 'Por favor, completa los campos correctamente',
      });
    }

    return Object.keys(newErrors).length === 0;
  };

  const handleNameChange = (value: string) => {
    setFormData((prev) => ({ ...prev, name: value }));

    if (autoSlug) {
      setFormData((prev) => ({ ...prev, slug: slugify(value) }));
    }

    if (touched.name) {
      setTouched((prev) => ({ ...prev, name: true }));
    }
  };

  const handleSlugChange = (value: string) => {
    setFormData((prev) => ({ ...prev, slug: value }));
    setAutoSlug(false);

    if (touched.slug) {
      setTouched((prev) => ({ ...prev, slug: true }));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({
      name: true,
      slug: true,
      description: true,
      logoPath: true,
    });

    if (validateForm()) {
      onConfirm(formData);
    }
  };

  if (!isOpen) {
    return null;
  }

  const title = mode === 'create' ? 'Nueva Marca' : 'Editar Marca';
  const submitLabel = mode === 'create' ? 'Crear Marca' : 'Guardar Cambios';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={onCancel} />
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md max-h-screen overflow-y-auto relative border border-gray-200">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-secondary/10 rounded-lg">
              <Package className="w-5 h-5 text-secondary" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
          </div>
          <button
            onClick={onCancel}
            disabled={loading}
            className="p-1.5 hover:bg-gray-200 rounded-lg transition-colors disabled:cursor-not-allowed"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          {/* Name Field */}
          <Input
            id="brand-name"
            label="Nombre de la marca"
            type="text"
            placeholder="Ej: Bacardi, Johnnie Walker, etc."
            value={formData.name}
            onChange={(e) => handleNameChange(e.target.value)}
            onBlur={() => handleBlur('name')}
            error={touched.name ? errors.name : undefined}
            disabled={loading}
            required
            maxLength={120}
          />

          {/* Slug Field */}
          <div className="flex flex-col gap-1.5">
            <label htmlFor="brand-slug" className="text-sm font-medium text-gray-700">
              Slug (URL) <span className="text-danger">*</span>
            </label>
            <input
              id="brand-slug"
              type="text"
              placeholder="bacardi, johnnie-walker, etc."
              value={formData.slug}
              onChange={(e) => handleSlugChange(e.target.value)}
              onBlur={() => handleBlur('slug')}
              disabled={loading}
              required
              maxLength={140}
              className={`w-full px-4 py-2.5 text-sm h-10 border rounded-lg bg-white text-gray-900 placeholder-gray-500 hover:border-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500 ${
                touched.slug && errors.slug ? 'border-danger focus:ring-danger' : 'border-gray-300'
              }`}
            />
            {touched.slug && errors.slug && (
              <p className="text-xs text-danger font-medium">{errors.slug}</p>
            )}
            {autoSlug && formData.name && (
              <p className="text-xs text-gray-500">
                El slug se genera automáticamente del nombre
              </p>
            )}
          </div>

          {/* Description Field */}
          <TextArea
            label="Descripción"
            placeholder="Describe la marca... (opcional)"
            value={formData.description || ''}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setFormData((prev) => ({
                ...prev,
                description: e.target.value || null,
              }))
            }
            onBlur={() => handleBlur('description')}
            error={touched.description ? errors.description : undefined}
            disabled={loading}
            maxLength={500}
          />

          {/* Logo Path Field */}
          <Input
            id="brand-logo-path"
            label="Ruta del logotipo (opcional)"
            type="text"
            placeholder="/logos/bacardi.png"
            value={formData.logoPath || ''}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                logoPath: e.target.value || null,
              }))
            }
            onBlur={() => handleBlur('logoPath')}
            error={touched.logoPath ? errors.logoPath : undefined}
            disabled={loading}
            maxLength={500}
          />
        </form>

        {/* Footer */}
        <div className="border-t border-gray-200 bg-gray-50 p-6 flex gap-3 justify-end rounded-b-xl">
          <Button
            variant="ghost"
            onClick={onCancel}
            disabled={loading}
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            isLoading={loading}
            disabled={loading}
          >
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
