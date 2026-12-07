import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Archive, Edit2, Eye, Package, Plus, Trash2 } from 'lucide-react';
import {
  archiveProduct,
  deleteProduct,
  fetchProducts,
} from '../../services/productService';
import { fetchCategories } from '../../services/categoryService';
import { formatCurrency, titleCaseEnum } from '../../lib/formatters';
import { useToast } from '../../context/ToastContext';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  LoadingSpinner,
  Modal,
  PageHeader,
  Pagination,
  SearchFilterBar,
} from '../../components/common/UI';
import { SelectInput } from '../../components/forms/FormControls';
import { DataTable } from '../../components/tables/DataTable';

const PAGE_SIZE = 15;

export function ProductsPage() {
  const navigate = useNavigate();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [productType, setProductType] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);

  const [viewItem, setViewItem] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, cats] = await Promise.all([
        fetchProducts({
          search,
          categoryId,
          productType,
          status,
          sortBy,
          sortAsc,
          page,
          pageSize: PAGE_SIZE,
        }),
        fetchCategories(),
      ]);
      setProducts(prodRes.items);
      setTotal(prodRes.total);
      setCategories(cats.filter((c) => !c.parent_id));
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, productType, status, sortBy, sortAsc, page]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSort = (key) => {
    if (sortBy === key) {
      setSortAsc((v) => !v);
    } else {
      setSortBy(key);
      setSortAsc(true);
    }
    setPage(1);
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    try {
      if (confirmAction.type === 'archive') {
        await archiveProduct(confirmAction.item.id);
        toast.success(`"${confirmAction.item.name}" archived.`);
      } else {
        await deleteProduct(confirmAction.item.id);
        toast.success(`"${confirmAction.item.name}" deleted.`);
      }
      setConfirmAction(null);
      await loadData();
    } catch (err) {
      toast.error(
        err.message || 'Unable to complete action. Orders referencing a product prevent hard deletion—use Archive instead.'
      );
    } finally {
      setActionLoading(false);
    }
  };

  const getPrimaryImage = (p) => {
    const imgs = p.product_images || [];
    return imgs.find((i) => i.is_primary)?.image_url || imgs[0]?.image_url || null;
  };

  const columns = [
    {
      key: 'name',
      label: 'Product',
      sortable: true,
      render: (row) => {
        const thumb = getPrimaryImage(row);
        return (
          <div className="flex items-center gap-3">
            {thumb ? (
              <img
                src={thumb}
                alt={row.name}
                className="h-11 w-11 shrink-0 rounded-lg border border-brand-border object-cover"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-pink-pale/50 text-brand-deep-rose">
                <Package className="h-5 w-5" />
              </div>
            )}
            <div>
              <p className="font-semibold text-brand-ink">{row.name}</p>
              <p className="text-xs text-brand-muted">
                {row.sku ? `SKU: ${row.sku} · ` : ''}
                {row.category?.name || 'Uncategorized'}
                {row.subcategory?.name ? ` / ${row.subcategory.name}` : ''}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'product_type',
      label: 'Type',
      render: (row) => <Badge tone="neutral">{titleCaseEnum(row.product_type)}</Badge>,
    },
    {
      key: 'selling_price',
      label: 'Price',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-semibold text-brand-cocoa">{formatCurrency(row.selling_price)}</span>
          {row.mrp_price && Number(row.mrp_price) > Number(row.selling_price) && (
            <span className="ml-1.5 text-xs text-brand-muted line-through">
              {formatCurrency(row.mrp_price)}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Badge
            tone={
              row.status === 'active'
                ? 'success'
                : row.status === 'draft'
                  ? 'warning'
                  : 'neutral'
            }
          >
            {titleCaseEnum(row.status)}
          </Badge>
          {!row.is_available && <Badge tone="error">Unavailable</Badge>}
        </div>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`View ${row.name}`}
            onClick={() => setViewItem(row)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Edit ${row.name}`}
            onClick={() => navigate(`/products/${row.id}/edit`)}
          >
            <Edit2 className="h-4 w-4" />
          </Button>
          {row.status !== 'archived' && (
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Archive ${row.name}`}
              onClick={() => setConfirmAction({ type: 'archive', item: row })}
            >
              <Archive className="h-4 w-4 text-brand-muted" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${row.name}`}
            onClick={() => setConfirmAction({ type: 'delete', item: row })}
            className="text-error hover:bg-[#FDF3F3]"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Store Catalogue"
        title="Products"
        description="Manage ready-made treats, made-to-order cakes, customizable items, and quotation products."
        actions={
          <Link to="/products/add">
            <Button>
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </Link>
        }
      />

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Search by product name, SKU, or slug..."
      >
        <SelectInput
          aria-label="Filter by category"
          value={categoryId}
          onChange={(e) => {
            setCategoryId(e.target.value);
            setPage(1);
          }}
          className="sm:w-44"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectInput>

        <SelectInput
          aria-label="Filter by product type"
          value={productType}
          onChange={(e) => {
            setProductType(e.target.value);
            setPage(1);
          }}
          className="sm:w-44"
        >
          <option value="">All Types</option>
          <option value="ready_made">Ready-Made</option>
          <option value="made_to_order">Made-to-Order</option>
          <option value="customizable">Customizable</option>
          <option value="quotation_required">Quotation Required</option>
        </SelectInput>

        <SelectInput
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="sm:w-40"
        >
          <option value="">Non-Archived</option>
          <option value="active">Active</option>
          <option value="draft">Draft</option>
          <option value="inactive">Inactive</option>
          <option value="archived">Archived</option>
        </SelectInput>
      </SearchFilterBar>

      <ErrorBanner error={error} onRetry={loadData} />

      <Card padding="p-0 overflow-hidden">
        {loading ? (
          <LoadingSpinner label="Loading products..." />
        ) : (
          <div className="p-4 sm:p-5">
            <DataTable
              columns={columns}
              rows={products}
              sortKey={sortBy}
              sortDirection={sortAsc ? 'asc' : 'desc'}
              onSort={handleSort}
              onRowClick={(row) => setViewItem(row)}
              emptyState={
                <EmptyState
                  icon={Package}
                  title="No Products Yet"
                  description="Your bakery products will appear here once added to Supabase."
                  action={
                    <Link to="/products/add">
                      <Button>
                        <Plus className="h-4 w-4" />
                        Add Your First Product
                      </Button>
                    </Link>
                  }
                />
              }
            />
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
          </div>
        )}
      </Card>

      {/* Product Detail Preview Modal */}
      <Modal
        open={Boolean(viewItem)}
        onClose={() => setViewItem(null)}
        title={viewItem?.name || 'Product Details'}
        subtitle={viewItem ? `${viewItem.category?.name || ''} · ${titleCaseEnum(viewItem.product_type)}` : ''}
      >
        {viewItem && (
          <div className="space-y-4 text-sm">
            {viewItem.product_images?.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {viewItem.product_images.map((img) => (
                  <div key={img.id} className="relative overflow-hidden rounded-xl border border-brand-border">
                    <img
                      src={img.image_url}
                      alt={img.alt_text || viewItem.name}
                      className="h-28 w-full object-cover"
                    />
                    {img.is_primary && (
                      <span className="absolute bottom-1 left-1 rounded bg-brand-ink/75 px-1.5 py-0.5 text-[10px] text-white">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
            <div className="grid grid-cols-2 gap-3 rounded-xl border border-brand-border bg-brand-ivory/50 p-4">
              <div>
                <p className="text-xs text-brand-muted">Selling Price</p>
                <p className="font-semibold text-brand-cocoa">{formatCurrency(viewItem.selling_price)}</p>
              </div>
              <div>
                <p className="text-xs text-brand-muted">Lead Time</p>
                <p className="font-semibold text-brand-cocoa">{viewItem.preparation_lead_time_hours} hours</p>
              </div>
              <div>
                <p className="text-xs text-brand-muted">Stock Tracking</p>
                <p className="font-medium">{viewItem.track_stock ? 'Enabled' : 'Disabled (Made-to-order)'}</p>
              </div>
              <div>
                <p className="text-xs text-brand-muted">SKU</p>
                <p className="font-medium">{viewItem.sku || '—'}</p>
              </div>
            </div>
            {viewItem.description && (
              <div>
                <p className="text-xs font-semibold text-brand-cocoa">Description</p>
                <p className="mt-1 whitespace-pre-line text-brand-muted">{viewItem.description}</p>
              </div>
            )}
            {viewItem.allergens && (
              <div>
                <p className="text-xs font-semibold text-brand-cocoa">Allergens</p>
                <p className="mt-1 text-brand-muted">{viewItem.allergens}</p>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setViewItem(null)}>
                Close
              </Button>
              <Button
                onClick={() => {
                  const id = viewItem.id;
                  setViewItem(null);
                  navigate(`/products/${id}/edit`);
                }}
              >
                <Edit2 className="h-4 w-4" />
                Edit Product
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
        loading={actionLoading}
        tone={confirmAction?.type === 'delete' ? 'danger' : 'primary'}
        title={confirmAction?.type === 'archive' ? 'Archive Product' : 'Delete Product'}
        message={
          confirmAction?.type === 'archive'
            ? `Archive "${confirmAction?.item?.name}"? It will be hidden from the active store while preserving historical order integrity.`
            : `Permanently delete "${confirmAction?.item?.name}"? If any order references this product, deletion will be blocked—use Archive instead.`
        }
        confirmLabel={confirmAction?.type === 'archive' ? 'Archive' : 'Delete Permanently'}
      />
    </div>
  );
}
