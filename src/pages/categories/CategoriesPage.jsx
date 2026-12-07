import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Edit2, FolderTree, Layers, Plus, Tags, Trash2 } from 'lucide-react';
import {
  createCategory,
  deleteCategory,
  deleteCollection,
  fetchCategories,
  fetchCollections,
  saveCollection,
  updateCategory,
  uploadCategoryImage,
} from '../../services/categoryService';
import { slugify } from '../../lib/formatters';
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
  SearchFilterBar,
} from '../../components/common/UI';
import {
  FormField,
  SelectInput,
  SingleImageUpload,
  TextArea,
  TextInput,
  ToggleSwitch,
} from '../../components/forms/FormControls';

const emptyCatForm = {
  name: '',
  slug: '',
  parent_id: '',
  description: '',
  image_url: '',
  image_path: '',
  display_order: 0,
  is_active: true,
};

const emptyColForm = {
  name: '',
  slug: '',
  description: '',
  display_order: 0,
  is_featured: false,
  is_active: true,
};

export function CategoriesPage({ openAddOnMount = false }) {
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState('categories');
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');

  const [catModalOpen, setCatModalOpen] = useState(openAddOnMount || location.pathname === '/categories/add');
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState(emptyCatForm);
  const [savingCat, setSavingCat] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [colModalOpen, setColModalOpen] = useState(false);
  const [editingCol, setEditingCol] = useState(null);
  const [colForm, setColForm] = useState(emptyColForm);
  const [savingCol, setSavingCol] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [cats, cols] = await Promise.all([fetchCategories(), fetchCollections()]);
      setCategories(cats);
      setCollections(cols);
    } catch (err) {
      setError(err.message || 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (location.pathname === '/categories/add') {
      setEditingCat(null);
      setCatForm(emptyCatForm);
      setCatModalOpen(true);
    }
  }, [location.pathname]);

  const parentCategories = useMemo(
    () => categories.filter((c) => !c.parent_id),
    [categories]
  );

  const parentNameMap = useMemo(() => {
    const m = new Map();
    categories.forEach((c) => m.set(c.id, c.name));
    return m;
  }, [categories]);

  const filteredCategories = useMemo(() => {
    return categories.filter((c) => {
      if (filterType === 'main' && c.parent_id) return false;
      if (filterType === 'sub' && !c.parent_id) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const pName = (parentNameMap.get(c.parent_id) || '').toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.slug.toLowerCase().includes(q) ||
          pName.includes(q)
        );
      }
      return true;
    });
  }, [categories, filterType, search, parentNameMap]);

  const openNewCategory = () => {
    setEditingCat(null);
    setCatForm(emptyCatForm);
    setCatModalOpen(true);
  };

  const openEditCategory = (cat) => {
    setEditingCat(cat);
    setCatForm({
      name: cat.name || '',
      slug: cat.slug || '',
      parent_id: cat.parent_id || '',
      description: cat.description || '',
      image_url: cat.image_url || '',
      image_path: cat.image_path || '',
      display_order: cat.display_order ?? 0,
      is_active: cat.is_active !== false,
    });
    setCatModalOpen(true);
  };

  const closeCatModal = () => {
    setCatModalOpen(false);
    if (location.pathname === '/categories/add') {
      navigate('/categories', { replace: true });
    }
  };

  const handleUploadImage = async (file) => {
    setUploadingImg(true);
    try {
      const { imageUrl, imagePath } = await uploadCategoryImage(file);
      setCatForm((prev) => ({ ...prev, image_url: imageUrl, image_path: imagePath }));
      toast.success('Category image uploaded.');
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catForm.name.trim()) {
      toast.error('Category name is required.');
      return;
    }
    setSavingCat(true);
    try {
      if (editingCat) {
        await updateCategory(editingCat.id, catForm);
        toast.success(`Category "${catForm.name}" updated.`);
      } else {
        await createCategory(catForm);
        toast.success(`Category "${catForm.name}" created.`);
      }
      closeCatModal();
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Unable to save category.');
    } finally {
      setSavingCat(false);
    }
  };

  const handleSaveCollection = async (e) => {
    e.preventDefault();
    if (!colForm.name.trim()) {
      toast.error('Collection name is required.');
      return;
    }
    setSavingCol(true);
    try {
      await saveCollection(editingCol?.id || null, colForm);
      toast.success(`Collection "${colForm.name}" saved.`);
      setColModalOpen(false);
      await loadData();
    } catch (err) {
      toast.error(err.message || 'Unable to save collection.');
    } finally {
      setSavingCol(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      if (confirmDelete.type === 'category') {
        await deleteCategory(confirmDelete.item.id);
        toast.success('Category deleted.');
      } else {
        await deleteCollection(confirmDelete.item.id);
        toast.success('Collection deleted.');
      }
      setConfirmDelete(null);
      await loadData();
    } catch (err) {
      toast.error(
        err.message ||
          'Cannot delete this item while subcategories or products still reference it.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Catalogue Structure"
        title="Categories & Collections"
        description="Organize Butter & Bloom main categories, subcategories, and multi-context browsing collections."
        actions={
          tab === 'categories' ? (
            <Button onClick={openNewCategory}>
              <Plus className="h-4 w-4" />
              Add Category
            </Button>
          ) : (
            <Button
              onClick={() => {
                setEditingCol(null);
                setColForm(emptyColForm);
                setColModalOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Add Collection
            </Button>
          )
        }
      />

      {/* Tabs */}
      <div className="inline-flex rounded-xl border border-brand-border bg-brand-warm-white p-1">
        <button
          type="button"
          onClick={() => setTab('categories')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'categories'
              ? 'bg-pink-pale text-brand-deep-rose'
              : 'text-brand-muted hover:text-brand-ink'
          }`}
        >
          <FolderTree className="h-4 w-4" />
          Categories ({categories.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('collections')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
            tab === 'collections'
              ? 'bg-pink-pale text-brand-deep-rose'
              : 'text-brand-muted hover:text-brand-ink'
          }`}
        >
          <Layers className="h-4 w-4" />
          Collections ({collections.length})
        </button>
      </div>

      <ErrorBanner error={error} onRetry={loadData} />

      {loading ? (
        <LoadingSpinner label="Loading catalogue structure..." />
      ) : tab === 'categories' ? (
        <>
          <SearchFilterBar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search categories or subcategories..."
          >
            <SelectInput
              aria-label="Filter category level"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="sm:w-48"
            >
              <option value="all">All Levels</option>
              <option value="main">Main Categories Only</option>
              <option value="sub">Subcategories Only</option>
            </SelectInput>
          </SearchFilterBar>

          <Card padding="p-0 overflow-hidden">
            {filteredCategories.length === 0 ? (
              <EmptyState
                icon={Tags}
                title="No Categories Found"
                description="Add a bakery category or adjust your search filter."
                action={
                  <Button onClick={openNewCategory}>
                    <Plus className="h-4 w-4" />
                    Add Category
                  </Button>
                }
              />
            ) : (
              <div className="divide-y divide-brand-border/80">
                {filteredCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-pink-pale/20 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-3.5">
                      {cat.image_url ? (
                        <img
                          src={cat.image_url}
                          alt={cat.name}
                          className="h-12 w-12 rounded-lg border border-brand-border object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-brand-border bg-pink-pale/60 text-brand-deep-rose">
                          <Tags className="h-5 w-5" />
                        </div>
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-brand-ink">{cat.name}</span>
                          {cat.parent_id ? (
                            <Badge tone="neutral">
                              Subcategory of {parentNameMap.get(cat.parent_id) || 'Parent'}
                            </Badge>
                          ) : (
                            <Badge tone="blush">Main Category</Badge>
                          )}
                          <Badge tone={cat.is_active ? 'success' : 'warning'}>
                            {cat.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-brand-muted">
                          Slug: <code className="text-[11px]">{cat.slug}</code> · Order:{' '}
                          {cat.display_order}
                          {cat.description ? ` · ${cat.description}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-center">
                      <Button variant="secondary" size="sm" onClick={() => openEditCategory(cat)}>
                        <Edit2 className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmDelete({ type: 'category', item: cat })}
                        className="text-error hover:bg-[#FDF3F3]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : (
        <Card padding="p-0 overflow-hidden">
          {collections.length === 0 ? (
            <EmptyState
              icon={Layers}
              title="No Collections Yet"
              description="Create browsing collections (e.g., Festive Hampers, Weekend Specials) so products can appear across contexts without duplication."
              action={
                <Button
                  onClick={() => {
                    setEditingCol(null);
                    setColForm(emptyColForm);
                    setColModalOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" />
                  Create First Collection
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-brand-border/80">
              {collections.map((col) => (
                <div
                  key={col.id}
                  className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-brand-ink">{col.name}</span>
                      {col.is_featured && <Badge tone="blush">Featured</Badge>}
                      <Badge tone={col.is_active ? 'success' : 'warning'}>
                        {col.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-xs text-brand-muted">
                      Slug: <code>{col.slug}</code> · Order: {col.display_order}
                      {col.description ? ` · ${col.description}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingCol(col);
                        setColForm({
                          name: col.name,
                          slug: col.slug,
                          description: col.description || '',
                          display_order: col.display_order ?? 0,
                          is_featured: Boolean(col.is_featured),
                          is_active: col.is_active !== false,
                        });
                        setColModalOpen(true);
                      }}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-error hover:bg-[#FDF3F3]"
                      onClick={() => setConfirmDelete({ type: 'collection', item: col })}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={closeCatModal}
        title={editingCat ? 'Edit Category' : 'Add Category'}
        subtitle="Create a main category or assign a parent to create a subcategory."
      >
        <form onSubmit={handleSaveCategory} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Category Name" required>
              <TextInput
                value={catForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setCatForm((p) => ({
                    ...p,
                    name,
                    slug: editingCat ? p.slug : slugify(name),
                  }));
                }}
                placeholder="e.g., Signature Tarts"
                required
              />
            </FormField>
            <FormField label="URL Slug" required>
              <TextInput
                value={catForm.slug}
                onChange={(e) => setCatForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                placeholder="signature-tarts"
                required
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Parent Category" hint="Leave empty for a top-level main category.">
              <SelectInput
                value={catForm.parent_id}
                onChange={(e) => setCatForm((p) => ({ ...p, parent_id: e.target.value }))}
              >
                <option value="">None (Main Category)</option>
                {parentCategories
                  .filter((p) => p.id !== editingCat?.id)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </SelectInput>
            </FormField>

            <FormField label="Display Order">
              <TextInput
                type="number"
                min="0"
                value={catForm.display_order}
                onChange={(e) => setCatForm((p) => ({ ...p, display_order: e.target.value }))}
              />
            </FormField>
          </div>

          <FormField label="Description">
            <TextArea
              rows={3}
              value={catForm.description}
              onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Short description of this bakery category..."
            />
          </FormField>

          <FormField label="Category Image">
            <SingleImageUpload
              imageUrl={catForm.image_url}
              uploading={uploadingImg}
              onUpload={handleUploadImage}
              onRemove={() => setCatForm((p) => ({ ...p, image_url: '', image_path: '' }))}
              label="Upload Category Image"
            />
          </FormField>

          <ToggleSwitch
            checked={catForm.is_active}
            onChange={(val) => setCatForm((p) => ({ ...p, is_active: val }))}
            label="Category Active"
            description="Only active categories appear in the storefront navigation."
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={closeCatModal}>
              Cancel
            </Button>
            <Button type="submit" loading={savingCat}>
              {editingCat ? 'Save Changes' : 'Create Category'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Collection Modal */}
      <Modal
        open={colModalOpen}
        onClose={() => setColModalOpen(false)}
        title={editingCol ? 'Edit Collection' : 'Add Collection'}
      >
        <form onSubmit={handleSaveCollection} className="space-y-4">
          <FormField label="Collection Name" required>
            <TextInput
              value={colForm.name}
              onChange={(e) => {
                const name = e.target.value;
                setColForm((p) => ({
                  ...p,
                  name,
                  slug: editingCol ? p.slug : slugify(name),
                }));
              }}
              placeholder="e.g., Festive Celebrations"
              required
            />
          </FormField>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Slug" required>
              <TextInput
                value={colForm.slug}
                onChange={(e) => setColForm((p) => ({ ...p, slug: slugify(e.target.value) }))}
                required
              />
            </FormField>
            <FormField label="Display Order">
              <TextInput
                type="number"
                min="0"
                value={colForm.display_order}
                onChange={(e) => setColForm((p) => ({ ...p, display_order: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Description">
            <TextArea
              rows={3}
              value={colForm.description}
              onChange={(e) => setColForm((p) => ({ ...p, description: e.target.value }))}
            />
          </FormField>
          <ToggleSwitch
            checked={colForm.is_featured}
            onChange={(v) => setColForm((p) => ({ ...p, is_featured: v }))}
            label="Featured Collection"
          />
          <ToggleSwitch
            checked={colForm.is_active}
            onChange={(v) => setColForm((p) => ({ ...p, is_active: v }))}
            label="Active"
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setColModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingCol}>
              Save Collection
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={`Delete ${confirmDelete?.type === 'category' ? 'Category' : 'Collection'}`}
        message={`Are you sure you want to delete "${confirmDelete?.item?.name}"? Categories with subcategories or linked products cannot be deleted.`}
        confirmLabel="Delete"
      />
    </div>
  );
}
