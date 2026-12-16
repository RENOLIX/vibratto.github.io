import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Photo } from '../components/ui.jsx';
import { formatDA } from '../lib/shop.js';
import { normalizeProduct } from '../lib/catalog.js';
import { stockOf, totalStock } from '../data/products.js';
import { millis, useCollection } from './data.js';
import { Btn, Empty, PageHead, SearchBox, Select } from './kit.jsx';
import ProductEditor from './ProductEditor.jsx';

export function stockState(p) {
  if (!p.stock) return null;
  if (p.sizes.every((s) => stockOf(p, s) === 0)) return { label: 'Rupture', tone: 'brick' };
  if (p.sizes.some((s) => stockOf(p, s) > 0 && stockOf(p, s) <= 2)) return { label: 'Stock bas', tone: 'amber' };
  return null;
}

export function useAdminCatalog() {
  const prods = useCollection('products');
  const cats = useCollection('categories');
  const products = useMemo(() => prods.items
    .map((d) => ({ ...normalizeProduct(d.id, d), createdAt: millis(d.createdAt), raw: d }))
    .sort((a, b) => b.createdAt - a.createdAt), [prods.items]);
  const categories = useMemo(() => cats.items.slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)), [cats.items]);
  const brands = useMemo(() => [...new Set(products.map((p) => p.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')), [products]);
  return { products, categories, brands, loading: prods.loading || cats.loading, error: prods.error };
}

export default function Products() {
  const { products, categories, brands, loading, error } = useAdminCatalog();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [brand, setBrand] = useState('');
  const [state, setState] = useState('');
  const editing = params.get('p');
  const open = (id) => setParams(id ? { p: id } : {}, { replace: false });

  // Lien direct /admin/produits?p=… vers un produit supprimé : on referme
  useEffect(() => {
    if (!loading && editing && editing !== 'nouveau' && !products.some((p) => p.id === editing)) setParams({}, { replace: true });
  }, [loading, editing, products, setParams]);

  const list = products.filter((p) => {
    if (cat && p.category !== cat) return false;
    if (brand && p.brand !== brand) return false;
    if (state === 'online' && !p.active) return false;
    if (state === 'offline' && p.active) return false;
    if (state === 'out' && stockState(p)?.label !== 'Rupture') return false;
    if (state === 'low' && !stockState(p)) return false;
    if (q) {
      const hay = `${p.name} ${p.brand} ${p.description}`.toLowerCase();
      if (!q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  const catName = (slug) => categories.find((c) => c.id === slug)?.name || 'Sans catégorie';
  const filtered = q || cat || brand || state;

  return (
    <div className="apage">
      <PageHead title="Produits" sub={loading ? 'Chargement…' : `${products.length} pièce${products.length > 1 ? 's' : ''} au catalogue`}>
        <Btn icon="plus" onClick={() => open('nouveau')}>Ajouter un produit</Btn>
      </PageHead>

      <div className="afilters">
        <SearchBox value={q} onChange={setQ} placeholder="Rechercher un produit, une marque…" />
        <Select value={cat} onChange={setCat} label="Catégorie">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select value={brand} onChange={setBrand} label="Marque">
          <option value="">Toutes les marques</option>
          {brands.map((b) => <option key={b} value={b}>{b}</option>)}
        </Select>
        <Select value={state} onChange={setState} label="État">
          <option value="">Tous les états</option>
          <option value="online">En ligne</option>
          <option value="offline">Hors ligne</option>
          <option value="low">Stock bas ou rupture</option>
          <option value="out">En rupture</option>
        </Select>
      </div>

      {error ? (
        <Empty icon="alert" title="Impossible de lire le catalogue">Vérifiez la connexion internet, puis rechargez la page.</Empty>
      ) : loading ? (
        <div className="avitrine" aria-busy="true">
          {Array.from({ length: 8 }, (_, i) => <div key={i} className="apiece apiece--skel"><span className="askel askel--photo" /><span className="askel askel--line" /><span className="askel askel--short" /></div>)}
        </div>
      ) : list.length === 0 ? (
        filtered
          ? <Empty icon="search" title="Aucun produit ne correspond" action={<Btn variant="line" onClick={() => { setQ(''); setCat(''); setBrand(''); setState(''); }}>Effacer les filtres</Btn>}>Essayez une autre recherche ou un autre filtre.</Empty>
          : <Empty icon="package" title="Le catalogue est vide" action={<Btn icon="plus" onClick={() => open('nouveau')}>Ajouter le premier produit</Btn>}>Ajoutez une pièce avec ses photos, ses tailles et son stock : elle apparaît aussitôt sur le site.</Empty>
      ) : (
        <ul className="avitrine">
          {list.map((p) => {
            const st = stockState(p);
            return (
              <li key={p.id}>
                <button type="button" className={`apiece${p.active ? '' : ' is-off'}`} onClick={() => open(p.id)}>
                  <span className="apiece__photo">
                    <Photo id={p.images[0]} alt="" ratio={1.25} sizes="(min-width: 1100px) 20vw, 45vw" />
                    <span className="apiece__tags">
                      {!p.active && <span className="apill apill--paper">Hors ligne</span>}
                      {st && <span className={`apill apill--${st.tone}`}>{st.label}</span>}
                    </span>
                    {p.images.length > 1 && <span className="apiece__count">{p.images.length} photos</span>}
                  </span>
                  <span className="apiece__meta">
                    <small>{p.brand || 'Sans marque'} · {catName(p.category)}</small>
                    <b>{p.name}</b>
                    <span className="apiece__line">
                      <span className="num">{formatDA(p.price)}{p.compareAt > 0 && <s className="apiece__was"> {formatDA(p.compareAt)}</s>}</span>
                      <span className="apiece__stock num">{p.stock ? `${totalStock(p)} en stock` : 'Stock libre'}</span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <ProductEditor
        key={editing || 'none'}
        productId={editing}
        product={editing && editing !== 'nouveau' ? products.find((p) => p.id === editing) : null}
        products={products}
        categories={categories}
        brands={brands}
        onClose={() => open(null)}
      />
    </div>
  );
}
