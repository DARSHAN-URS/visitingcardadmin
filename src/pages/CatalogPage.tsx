import React, { useState } from 'react';
import {
  Plus,
  Zap,
  Droplets,
  Hammer,
  Wrench,
  Paintbrush,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Trash2,
} from 'lucide-react';
import { CategoryItem, SubcategoryItem, ServiceItem } from '../types';
import { Modal } from '../components/Modal';

interface CatalogPageProps {
  categories: CategoryItem[];
  subcategories: SubcategoryItem[];
  services: ServiceItem[];
  globalSearch?: string;
  onCreateCategory: (cat: Omit<CategoryItem, 'id' | 'subcategories_count' | 'services_count'>) => Promise<void>;
  onToggleStatus: (id: string) => Promise<void>;
  onDeleteCategory: (id: string) => Promise<void>;
  onCreateSubcategory: (sub: {
    category_id: string;
    name: string;
    slug: string;
    description: string;
    is_active: boolean;
  }) => Promise<void>;
  onToggleSubcategoryStatus: (id: string) => Promise<void>;
  onDeleteSubcategory: (id: string) => Promise<void>;
  onCreateService: (srv: {
    subcategory_id: string;
    name: string;
    slug: string;
    short_description: string;
    base_price: number;
    price_type: 'FIXED' | 'HOURLY' | 'INSPECTION';
    estimated_duration_minutes: number;
    is_active: boolean;
  }) => Promise<void>;
  onToggleServiceStatus: (id: string) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  marginTop: 6,
  backgroundColor: 'var(--bg-dark-700)',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-sm)',
  padding: '8px 12px',
  color: 'var(--text-primary)',
  outline: 'none',
};

const toSlug = (val: string) =>
  val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

export const CatalogPage: React.FC<CatalogPageProps> = ({
  categories,
  subcategories,
  services,
  globalSearch = '',
  onCreateCategory,
  onToggleStatus,
  onDeleteCategory,
  onCreateSubcategory,
  onToggleSubcategoryStatus,
  onDeleteSubcategory,
  onCreateService,
  onToggleServiceStatus,
  onDeleteService,
}) => {
  const [catalogTab, setCatalogTab] = useState<'categories' | 'subcategories' | 'services'>('categories');

  // Category modal state
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catSlug, setCatSlug] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('Zap');

  // Subcategory modal state
  const [isAddSubOpen, setIsAddSubOpen] = useState(false);
  const [subCategoryId, setSubCategoryId] = useState('');
  const [subName, setSubName] = useState('');
  const [subSlug, setSubSlug] = useState('');
  const [subDesc, setSubDesc] = useState('');

  // Service modal state
  const [isAddSrvOpen, setIsAddSrvOpen] = useState(false);
  const [srvSubcategoryId, setSrvSubcategoryId] = useState('');
  const [srvName, setSrvName] = useState('');
  const [srvSlug, setSrvSlug] = useState('');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvPrice, setSrvPrice] = useState('499');
  const [srvPriceType, setSrvPriceType] = useState<'FIXED' | 'HOURLY' | 'INSPECTION'>('FIXED');
  const [srvDuration, setSrvDuration] = useState('60');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const q = globalSearch.trim().toLowerCase();
  const filteredCategories = categories.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
  );
  const filteredSubcategories = subcategories.filter(
    (s) => !q || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q)
  );
  const filteredServices = services.filter(
    (s) => !q || s.name.toLowerCase().includes(q) || s.short_description.toLowerCase().includes(q)
  );

  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap':
        return <Zap size={22} color="var(--brand-primary)" />;
      case 'Droplets':
        return <Droplets size={22} color="#3B82F6" />;
      case 'Hammer':
        return <Hammer size={22} color="#F59E0B" />;
      case 'Wrench':
        return <Wrench size={22} color="#10B981" />;
      case 'Paintbrush':
        return <Paintbrush size={22} color="#EC4899" />;
      default:
        return <Sparkles size={22} color="#A855F7" />;
    }
  };

  const handleCatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setIsSubmitting(true);
    try {
      await onCreateCategory({
        name: catName.trim(),
        slug: catSlug.trim() || toSlug(catName),
        description: catDesc.trim(),
        icon: catIcon,
        image_url: '',
        is_active: true,
      });
      setIsAddCatOpen(false);
      setCatName('');
      setCatSlug('');
      setCatDesc('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetCatId = subCategoryId || categories[0]?.id || '';
    if (!subName.trim() || !targetCatId) return;
    setIsSubmitting(true);
    try {
      await onCreateSubcategory({
        category_id: targetCatId,
        name: subName.trim(),
        slug: subSlug.trim() || toSlug(subName),
        description: subDesc.trim(),
        is_active: true,
      });
      setIsAddSubOpen(false);
      setSubName('');
      setSubSlug('');
      setSubDesc('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSrvSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetSubId = srvSubcategoryId || subcategories[0]?.id || '';
    if (!srvName.trim() || !targetSubId) return;
    setIsSubmitting(true);
    try {
      await onCreateService({
        subcategory_id: targetSubId,
        name: srvName.trim(),
        slug: srvSlug.trim() || toSlug(srvName),
        short_description: srvDesc.trim(),
        base_price: Math.max(0, Number(srvPrice) || 0),
        price_type: srvPriceType,
        estimated_duration_minutes: Math.max(15, Number(srvDuration) || 60),
        is_active: true,
      });
      setIsAddSrvOpen(false);
      setSrvName('');
      setSrvSlug('');
      setSrvDesc('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="catalog-page">
      <div className="content-panel">
        <div className="panel-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="panel-title-group">
            <h3>Service Marketplace Catalog</h3>
            <p>Manage categories, subcategories, and standard service pricing</p>
          </div>

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {(['categories', 'subcategories', 'services'] as const).map((tab) => (
              <button
                key={tab}
                className={`btn btn-sm ${catalogTab === tab ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCatalogTab(tab)}
                style={{ textTransform: 'capitalize' }}
              >
                {tab} (
                {tab === 'categories'
                  ? filteredCategories.length
                  : tab === 'subcategories'
                  ? filteredSubcategories.length
                  : filteredServices.length}
                )
              </button>
            ))}

            {catalogTab === 'categories' && (
              <button className="btn btn-primary btn-sm" onClick={() => setIsAddCatOpen(true)}>
                <Plus size={15} /> Add Category
              </button>
            )}
            {catalogTab === 'subcategories' && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSubCategoryId(categories[0]?.id || '');
                  setIsAddSubOpen(true);
                }}
              >
                <Plus size={15} /> Add Subcategory
              </button>
            )}
            {catalogTab === 'services' && (
              <button
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setSrvSubcategoryId(subcategories[0]?.id || '');
                  setIsAddSrvOpen(true);
                }}
              >
                <Plus size={15} /> Add Service
              </button>
            )}
          </div>
        </div>

        {/* Categories Tab */}
        {catalogTab === 'categories' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
              gap: 20,
            }}
          >
            {filteredCategories.map((cat) => (
              <div
                key={cat.id}
                style={{
                  backgroundColor: 'var(--bg-dark-700)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-subtle)',
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: '10px',
                        backgroundColor: 'rgba(255,255,255,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {getCategoryIcon(cat.icon)}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                        {cat.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/{cat.slug}</div>
                    </div>
                  </div>
                  <span className={`badge ${cat.is_active ? 'verified' : 'rejected'}`}>
                    {cat.is_active ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>

                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {cat.description || 'No description'}
                </p>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: 'auto',
                    paddingTop: 12,
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.8rem',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, color: 'var(--text-muted)' }}>
                    <span>
                      <strong style={{ color: 'var(--text-primary)' }}>{cat.subcategories_count}</strong> sub
                    </span>
                    <span>
                      <strong style={{ color: 'var(--brand-primary)' }}>{cat.services_count}</strong> srv
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => onToggleStatus(cat.id)}
                      style={{ gap: 4 }}
                    >
                      {cat.is_active ? (
                        <>
                          <ToggleRight size={16} color="var(--status-verified)" /> Deactivate
                        </>
                      ) : (
                        <>
                          <ToggleLeft size={16} /> Activate
                        </>
                      )}
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      title="Delete category"
                      onClick={() => onDeleteCategory(cat.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Subcategories Tab */}
        {catalogTab === 'subcategories' && (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Subcategory</th>
                  <th>Parent Category</th>
                  <th>Services</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubcategories.map((sub) => {
                  const parent = categories.find((c) => c.id === sub.category_id);
                  return (
                    <tr key={sub.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{sub.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/{sub.slug}</div>
                      </td>
                      <td>{parent?.name || sub.category_id}</td>
                      <td>{sub.services_count}</td>
                      <td>
                        <span className={`badge ${sub.is_active ? 'verified' : 'rejected'}`}>
                          {sub.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => onToggleSubcategoryStatus(sub.id)}
                          >
                            {sub.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => onDeleteSubcategory(sub.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredSubcategories.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                      No subcategories found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Services Tab */}
        {catalogTab === 'services' && (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Subcategory</th>
                  <th>Base Price</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredServices.map((srv) => {
                  const sub = subcategories.find((s) => s.id === srv.subcategory_id);
                  return (
                    <tr key={srv.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{srv.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {srv.short_description || `/${srv.slug}`}
                        </div>
                      </td>
                      <td>{sub?.name || srv.subcategory_id}</td>
                      <td style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                        ₹{srv.base_price.toLocaleString('en-IN')} ({srv.price_type})
                      </td>
                      <td>{srv.estimated_duration_minutes} min</td>
                      <td>
                        <span className={`badge ${srv.is_active ? 'verified' : 'rejected'}`}>
                          {srv.is_active ? 'ACTIVE' : 'INACTIVE'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => onToggleServiceStatus(srv.id)}
                          >
                            {srv.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => onDeleteService(srv.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredServices.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                      No services found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Category Modal */}
      <Modal
        isOpen={isAddCatOpen}
        onClose={() => setIsAddCatOpen(false)}
        title="Add New Service Category"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsAddCatOpen(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleCatSubmit}
              disabled={isSubmitting || !catName.trim()}
            >
              {isSubmitting ? 'Creating...' : 'Create Category'}
            </button>
          </>
        }
      >
        <form onSubmit={handleCatSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Category Name *
            </label>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => {
                setCatName(e.target.value);
                setCatSlug(toSlug(e.target.value));
              }}
              placeholder="e.g., Solar Panel Installation"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              URL Slug
            </label>
            <input
              type="text"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              placeholder="solar-panel-installation"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Icon Type
            </label>
            <select value={catIcon} onChange={(e) => setCatIcon(e.target.value)} style={inputStyle}>
              <option value="Zap">Zap (Electrical / Power)</option>
              <option value="Droplets">Droplets (Plumbing / Liquid)</option>
              <option value="Hammer">Hammer (Woodwork / Construction)</option>
              <option value="Wrench">Wrench (Appliances / Mechanical)</option>
              <option value="Paintbrush">Paintbrush (Decor / Wall paint)</option>
              <option value="Sparkles">Sparkles (Cleaning / Polish)</option>
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Description
            </label>
            <textarea
              rows={3}
              value={catDesc}
              onChange={(e) => setCatDesc(e.target.value)}
              placeholder="Overview of services included under this domain..."
              style={{ ...inputStyle, fontFamily: 'inherit' }}
            />
          </div>
        </form>
      </Modal>

      {/* Add Subcategory Modal */}
      <Modal
        isOpen={isAddSubOpen}
        onClose={() => setIsAddSubOpen(false)}
        title="Add New Subcategory"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsAddSubOpen(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSubSubmit}
              disabled={isSubmitting || !subName.trim() || (!subCategoryId && categories.length === 0)}
            >
              {isSubmitting ? 'Creating...' : 'Create Subcategory'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSubSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Parent Category *
            </label>
            <select
              value={subCategoryId || categories[0]?.id || ''}
              onChange={(e) => setSubCategoryId(e.target.value)}
              style={inputStyle}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Subcategory Name *
            </label>
            <input
              type="text"
              required
              value={subName}
              onChange={(e) => {
                setSubName(e.target.value);
                setSubSlug(toSlug(e.target.value));
              }}
              placeholder="e.g., Pipe & Leak Repairs"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              URL Slug
            </label>
            <input
              type="text"
              value={subSlug}
              onChange={(e) => setSubSlug(e.target.value)}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Description
            </label>
            <textarea
              rows={2}
              value={subDesc}
              onChange={(e) => setSubDesc(e.target.value)}
              style={{ ...inputStyle, fontFamily: 'inherit' }}
            />
          </div>
        </form>
      </Modal>

      {/* Add Service Modal */}
      <Modal
        isOpen={isAddSrvOpen}
        onClose={() => setIsAddSrvOpen(false)}
        title="Add New Catalog Service"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setIsAddSrvOpen(false)}>
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={handleSrvSubmit}
              disabled={isSubmitting || !srvName.trim() || (!srvSubcategoryId && subcategories.length === 0)}
            >
              {isSubmitting ? 'Creating...' : 'Create Service'}
            </button>
          </>
        }
      >
        <form onSubmit={handleSrvSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Subcategory *
            </label>
            <select
              value={srvSubcategoryId || subcategories[0]?.id || ''}
              onChange={(e) => setSrvSubcategoryId(e.target.value)}
              style={inputStyle}
            >
              {subcategories.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Service Name *
            </label>
            <input
              type="text"
              required
              value={srvName}
              onChange={(e) => {
                setSrvName(e.target.value);
                setSrvSlug(toSlug(e.target.value));
              }}
              placeholder="e.g., Tap & Faucet Replacement"
              style={inputStyle}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                Base Price (₹)
              </label>
              <input
                type="number"
                min={0}
                value={srvPrice}
                onChange={(e) => setSrvPrice(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                Price Type
              </label>
              <select
                value={srvPriceType}
                onChange={(e) => setSrvPriceType(e.target.value as ServiceItem['price_type'])}
                style={inputStyle}
              >
                <option value="FIXED">FIXED</option>
                <option value="HOURLY">HOURLY</option>
                <option value="INSPECTION">INSPECTION</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                Duration (min)
              </label>
              <input
                type="number"
                min={15}
                value={srvDuration}
                onChange={(e) => setSrvDuration(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>
          <div>
            <label style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              Short Description
            </label>
            <textarea
              rows={2}
              value={srvDesc}
              onChange={(e) => setSrvDesc(e.target.value)}
              style={{ ...inputStyle, fontFamily: 'inherit' }}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
