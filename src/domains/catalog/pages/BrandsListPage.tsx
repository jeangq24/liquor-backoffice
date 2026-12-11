/**
 * BrandsListPage
 * BO-11 & BO-12: List, create, edit, and manage brands with pagination and filters
 * Features:
 * - List and query brands (BO-11)
 * - Create, edit, activate, deactivate brands (BO-12)
 * - Pagination controls
 * - Search and status filters
 * - Loading, empty, and error states
 * - Role-based access control (ADMIN, MANAGER)
 * - Confirmation dialogs for sensitive operations
 */

import { useEffect, useState } from 'react';
import { AppLayout } from '@/layouts/AppLayout';
import { useAuth } from '@/domains/auth/hooks/useAuth';
import { useBrandsOptimized } from '@/hooks/useBrandsOptimized';
import { useBrandMutations } from '@/hooks/useBrandMutations';
import { useToast } from '@/hooks/useToast';
import { Button, Input, Alert } from '@/components/atoms';
import { BrandFormModal } from '@/domains/catalog/components';
import { ConfirmationModal } from '@/components/organisms/ConfirmationModal';
import { SuccessModal } from '@/components/organisms/SuccessModal';
import { ChevronLeft, ChevronRight, Plus, Edit2, Check, X } from 'lucide-react';
import type { Brand } from '@/types';

type ModalMode = 'create' | 'edit' | null;
type ConfirmationType = 'activate' | 'deactivate' | null;
type SuccessType = 'create' | 'edit' | 'activate' | 'deactivate' | null;

export function BrandsListPage() {
  const { user } = useAuth();
  const toast = useToast();
  const { brands, loading, error, pagination, fetchBrands, clearCache } = useBrandsOptimized();
  const { loading: mutationLoading, error: mutationError, createBrand, updateBrand, activateBrand, deactivateBrand } = useBrandMutations();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [confirmationType, setConfirmationType] = useState<ConfirmationType>(null);
  const [brandToConfirm, setBrandToConfirm] = useState<Brand | null>(null);
  const [successType, setSuccessType] = useState<SuccessType>(null);
  const [successBrandName, setSuccessBrandName] = useState<string>('');

  const canManageBrands = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  useEffect(() => {
    if (error) {
      toast.error({
        title: 'Error al cargar marcas',
        message: error.message || 'No fue posible cargar la lista de marcas. Intenta nuevamente.',
      });
    }
  }, [error, toast]);

  useEffect(() => {
    if (mutationError) {
      toast.error({
        title: 'Error en la operación',
        message: mutationError.message || 'Ocurrió un error al procesar la solicitud.',
      });
    }
  }, [mutationError, toast]);

  useEffect(() => {
    fetchBrands({
      page: currentPage,
      limit: 10,
      search: searchQuery || undefined,
      isActive: activeFilter,
    });
  }, [currentPage, searchQuery, activeFilter, fetchBrands]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleFilterChange = (value: string) => {
    if (value === 'all') {
      setActiveFilter(undefined);
    } else if (value === 'active') {
      setActiveFilter(true);
    } else if (value === 'inactive') {
      setActiveFilter(false);
    }
    setCurrentPage(1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    const totalPages = Math.ceil(pagination.total / pagination.limit);
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleCreateBrand = () => {
    setSelectedBrand(null);
    setModalMode('create');
  };

  const handleEditBrand = (brand: Brand) => {
    setSelectedBrand(brand);
    setModalMode('edit');
  };

  const handleActivateBrand = (brand: Brand) => {
    setBrandToConfirm(brand);
    setConfirmationType('activate');
  };

  const handleDeactivateBrand = (brand: Brand) => {
    setBrandToConfirm(brand);
    setConfirmationType('deactivate');
  };

  const handleFormSubmit = async (data: { name: string; slug: string; description: string | null; logoPath: string | null }) => {
    let result = null;

    if (modalMode === 'create') {
      result = await createBrand(data);
      if (result) {
        setSuccessType('create');
        setSuccessBrandName(result.name);
        clearCache(); // Clear cache after creation
      }
    } else if (modalMode === 'edit' && selectedBrand) {
      result = await updateBrand(selectedBrand.id, data);
      if (result) {
        setSuccessType('edit');
        setSuccessBrandName(result.name);
        clearCache(); // Clear cache after update
      }
    }

    if (result) {
      setModalMode(null);
      setSelectedBrand(null);
      await fetchBrands({
        page: currentPage,
        limit: 10,
        search: searchQuery || undefined,
        isActive: activeFilter,
      });
    }
  };

  const handleConfirmation = async () => {
    if (!brandToConfirm) return;

    let result = null;
    if (confirmationType === 'activate') {
      result = await activateBrand(brandToConfirm.id);
      if (result) {
        setSuccessType('activate');
        setSuccessBrandName(result.name);
        clearCache(); // Clear cache after activation
        toast.success({
          title: 'Marca activada',
          message: `"${result.name}" ha sido activada exitosamente.`,
        });
      }
    } else if (confirmationType === 'deactivate') {
      result = await deactivateBrand(brandToConfirm.id);
      if (result) {
        setSuccessType('deactivate');
        setSuccessBrandName(result.name);
        clearCache(); // Clear cache after deactivation
        toast.success({
          title: 'Marca desactivada',
          message: `"${result.name}" ha sido desactivada exitosamente.`,
        });
      }
    }

    if (result) {
      setConfirmationType(null);
      setBrandToConfirm(null);
      await fetchBrands({
        page: currentPage,
        limit: 10,
        search: searchQuery || undefined,
        isActive: activeFilter,
      });
    }
  };

  const totalPages = Math.ceil(pagination.total / pagination.limit) || 1;

  if (loading && brands.length === 0) {
    return (
      <AppLayout title="Marcas" subtitle="Gestiona el catálogo de marcas">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin">
            <div className="h-12 w-12 border-4 border-secondary border-t-primary rounded-full" />
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Marcas" subtitle="Gestiona el catálogo de marcas">
      <div className="flex flex-col gap-6 h-full">
        {/* Filters Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="mb-6">
            <h3 className="text-base font-semibold text-primary">Filtros y Búsqueda</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Buscar marca</label>
              <Input
                placeholder="Por nombre..."
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                disabled={loading}
              />
            </div>

            {/* Status Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-gray-700">Estado</label>
              <select
                value={
                  activeFilter === undefined ? 'all' : activeFilter ? 'active' : 'inactive'
                }
                onChange={(e) => handleFilterChange(e.target.value)}
                disabled={loading}
                className="w-full px-4 py-2.5 h-10 text-sm border border-gray-300 rounded-lg bg-white text-gray-900 hover:border-gray-400 transition-all focus:outline-none focus:ring-2 focus:ring-info focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed disabled:text-gray-500"
              >
                <option value="all">Todos los estados</option>
                <option value="active">Activos</option>
                <option value="inactive">Inactivos</option>
              </select>
            </div>

            {/* New Brand Button */}
            {canManageBrands && (
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700">Acciones</label>
                <Button
                  onClick={handleCreateBrand}
                  className="w-full"
                  size="md"
                  disabled={mutationLoading}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nueva Marca
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Error State */}
        {error && (
          <Alert
            variant="danger"
            title="Error al cargar marcas"
            message={
              error.message || 'No fue posible cargar la lista de marcas. Intenta nuevamente.'
            }
          />
        )}

        {/* Empty State */}
        {!error && !loading && brands.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col items-center justify-center py-16">
            <svg
              className="w-20 h-20 text-gray-300 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 20v-4m0 0V7a2 2 0 012-2h6a2 2 0 012 2v9m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V7a2 2 0 00-2-2h-6a2 2 0 00-2 2v9m6-6h0"
              />
            </svg>
            <p className="text-gray-600 font-medium text-lg mb-2">No se encontraron marcas</p>
            <p className="text-gray-500 text-sm mb-6 max-w-xs text-center">
              {searchQuery || activeFilter !== undefined
                ? 'Intenta con otros criterios de búsqueda'
                : 'Comienza agregando una nueva marca'}
            </p>
            {canManageBrands && !searchQuery && activeFilter === undefined && (
              <Button
                onClick={handleCreateBrand}
                size="md"
                disabled={mutationLoading}
              >
                <Plus className="w-4 h-4 mr-2" />
                Nueva Marca
              </Button>
            )}
          </div>
        )}

        {/* Table Section */}
        {!error && brands.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col flex-1 overflow-hidden">
            {/* Table */}
            <div className="overflow-x-auto flex-1 min-h-0">
              <table className="w-full h-full">
                <thead>
                  <tr className="bg-gray-100 border-b border-gray-300">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase">
                      Nombre
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase">
                      Descripción
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-gray-800 uppercase">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-800 uppercase">
                      Creado
                    </th>
                    {canManageBrands && (
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-800 uppercase">
                        Acciones
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {brands.map((brand) => (
                    <tr
                      key={brand.id}
                      className="hover:bg-primary-dark/5 transition-colors duration-150 group"
                    >
                      <td className="px-6 py-5 text-sm font-semibold text-primary whitespace-nowrap group-hover:text-secondary transition-colors">
                        {brand.name}
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-600 max-w-xs truncate">
                        {brand.description || '-'}
                      </td>
                      <td className="px-6 py-5 text-center text-sm">
                        {brand.isActive ? (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-secondary/10 text-secondary border border-secondary/20">
                            <span className="w-2 h-2 bg-secondary rounded-full mr-2"></span>
                            Activo
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-gray-200 text-gray-700 border border-gray-300">
                            <span className="w-2 h-2 bg-gray-500 rounded-full mr-2"></span>
                            Inactivo
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-5 text-sm text-gray-600 whitespace-nowrap">
                        {brand.createdAt
                          ? new Date(brand.createdAt).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : '-'}
                      </td>
                      {canManageBrands && (
                        <td className="px-6 py-5 text-center text-sm">
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => handleEditBrand(brand)}
                              disabled={mutationLoading}
                              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded bg-info hover:bg-info-light text-white text-xs font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                              title="Editar marca"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            {brand.isActive ? (
                              <button
                                onClick={() => handleDeactivateBrand(brand)}
                                disabled={mutationLoading}
                                className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded bg-danger hover:bg-danger-light text-white text-xs font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Desactivar marca"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            ) : (
                              <button
                                onClick={() => handleActivateBrand(brand)}
                                disabled={mutationLoading}
                                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded bg-secondary hover:bg-secondary-light text-white text-xs font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Activar marca"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-gray-600">
                Mostrando{' '}
                <span className="font-semibold text-gray-900">
                  {brands.length > 0 ? (currentPage - 1) * pagination.limit + 1 : 0}
                </span>
                {' - '}
                <span className="font-semibold text-gray-900">
                  {Math.min(currentPage * pagination.limit, pagination.total)}
                </span>
                {' de '}
                <span className="font-semibold text-gray-900">{pagination.total}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1 || loading}
                  className="inline-flex items-center justify-center px-2.5 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs"
                  title="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <span className="text-xs text-gray-600 px-3 py-1.5">
                  {currentPage} / {totalPages}
                </span>

                <button
                  onClick={handleNextPage}
                  disabled={currentPage >= totalPages || loading}
                  className="inline-flex items-center justify-center px-2.5 py-1.5 rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs"
                  title="Página siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Brand Form Modal */}
      <BrandFormModal
        isOpen={modalMode !== null}
        mode={modalMode || 'create'}
        brand={selectedBrand}
        loading={mutationLoading}
        error={mutationError?.message || null}
        onConfirm={handleFormSubmit}
        onCancel={() => {
          setModalMode(null);
          setSelectedBrand(null);
        }}
      />

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={confirmationType !== null}
        title={
          confirmationType === 'activate' ? 'Activar marca' : 'Desactivar marca'
        }
        message={
          confirmationType === 'activate'
            ? `¿Estás seguro de que deseas activar la marca "${brandToConfirm?.name}"?`
            : `¿Estás seguro de que deseas desactivar la marca "${brandToConfirm?.name}"?`
        }
        confirmLabel={confirmationType === 'activate' ? 'Activar' : 'Desactivar'}
        cancelLabel="Cancelar"
        variant={confirmationType === 'deactivate' ? 'danger' : 'primary'}
        loading={mutationLoading}
        onConfirm={handleConfirmation}
        onCancel={() => {
          setConfirmationType(null);
          setBrandToConfirm(null);
        }}
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={successType !== null}
        title={
          successType === 'create'
            ? 'Marca creada'
            : successType === 'edit'
              ? 'Marca actualizada'
              : successType === 'activate'
                ? 'Marca activada'
                : 'Marca desactivada'
        }
        message={
          successType === 'create'
            ? `La marca "${successBrandName}" ha sido creada exitosamente.`
            : successType === 'edit'
              ? `La marca "${successBrandName}" ha sido actualizada exitosamente.`
              : successType === 'activate'
                ? `La marca "${successBrandName}" ha sido activada exitosamente.`
                : `La marca "${successBrandName}" ha sido desactivada exitosamente.`
        }
        onClose={() => {
          setSuccessType(null);
          setSuccessBrandName('');
        }}
      />
    </AppLayout>
  );
}
