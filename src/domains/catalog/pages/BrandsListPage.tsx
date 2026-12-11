/**
 * BrandsListPage
 * BO-11: List and query brands with pagination, filters, and error handling
 * Features:
 * - Table with brands data
 * - Pagination controls
 * - Search filter
 * - Active/Inactive filter
 * - Loading, empty, and error states
 * - Role-based access control (ADMIN, MANAGER)
 */

import { useEffect, useState } from 'react';
import { AppLayout } from '@/layouts/AppLayout';
import { useAuth } from '@/domains/auth/hooks/useAuth';
import { useBrands } from '@/hooks/useBrands';
import { Button, Input, Alert } from '@/components/atoms';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

export function BrandsListPage() {
  const { user } = useAuth();
  const { brands, loading, error, pagination, fetchBrands } = useBrands();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<boolean | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);

  const canManageBrands = user?.role === 'ADMIN' || user?.role === 'MANAGER';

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
                  onClick={() => {
                    // TODO: Implement create brand modal
                  }}
                  className="w-full"
                  size="md"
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
                onClick={() => {
                  // TODO: Implement create brand modal
                }}
                size="md"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nueva Marca
              </Button>
            )}
          </div>
        )}

        {/* Table Section */}
        {!error && brands.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 flex flex-col flex-1">
            {/* Table */}
            <div className="overflow-x-auto flex-1">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Nombre
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Descripción
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Estado
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Creado
                    </th>
                    {canManageBrands && (
                      <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Acciones
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {brands.map((brand) => (
                    <tr
                      key={brand.id}
                      className="border-b border-gray-200 hover:bg-gray-50 transition-colors duration-150"
                    >
                      <td className="px-6 py-4 text-sm font-semibold text-primary whitespace-nowrap">
                        {brand.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                        {brand.description || '-'}
                      </td>
                      <td className="px-6 py-4 text-center text-sm">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                            brand.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {brand.isActive ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 whitespace-nowrap">
                        {brand.createdAt
                          ? new Date(brand.createdAt).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })
                          : '-'}
                      </td>
                      {canManageBrands && (
                        <td className="px-6 py-4 text-center text-sm">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              // TODO: Implement edit brand
                            }}
                          >
                            Editar
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="border-t border-gray-200 bg-gray-50 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm text-gray-600">
                Mostrando{' '}
                <span className="font-semibold">
                  {brands.length > 0 ? (currentPage - 1) * pagination.limit + 1 : 0}
                </span>
                {' - '}
                <span className="font-semibold">
                  {Math.min(currentPage * pagination.limit, pagination.total)}
                </span>
                {' de '}
                <span className="font-semibold">{pagination.total}</span>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handlePrevPage}
                  disabled={currentPage === 1 || loading}
                  className="gap-2"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </Button>

                <div className="text-sm text-gray-600 px-4 whitespace-nowrap">
                  Página <span className="font-semibold">{currentPage}</span> de{' '}
                  <span className="font-semibold">{totalPages}</span>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages || loading}
                  className="gap-2"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
