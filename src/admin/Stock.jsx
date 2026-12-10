import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Photo } from '../components/ui.jsx';
import { stockOf, totalStock } from '../data/products.js';
import { setStock } from './data.js';
import { Empty, PageHead, SearchBox, Select, useToast } from './kit.jsx';
import { Icon } from './icons.jsx';
import { stockState, useAdminCatalog } from './Products.jsx';

function Cell({ product, size }) {
  const toast = useToast();
  const value = stockOf(product, size);
  const [draft, setDraft] = useState(String(value));
  const [state, setState] = useState('idle'); // idle | saving | saved
  useEffect(() => { setDraft(String(value)); }, [value]);
  const commit = async (n) => {
    const next = Math.max(0, Math.min(9999, Math.round(Number(n) || 0)));
    setDraft(String(next));
    if (next === value) return;
    setState('saving');
    try {
      await setStock(product.id, size, next);
      setState('saved');
      setTimeout(() => setState('idle'), 1200);
    } catch {
      setDraft(String(value));
      setState('idle');
      toast('Stock non enregistré. Vérifiez la connexion.', 'error');
    }
  };
  return (
    <div className={`acell${value === 0 ? ' is-zero' : value <= 2 ? ' is-low' : ''}${state === 'saved' ? ' is-saved' : ''}`}>
      <span className="acell__size">{size === 'Unique' ? 'Unique' : size}</span>
      <div className="acell__ctrl">
        <button type="button" onClick={() => commit(Number(draft) - 1)} aria-label={`Retirer 1 en ${size}`} disabled={Number(draft) <= 0}><Icon name="minus" size={15} /></button>
        <input className="num" inputMode="numeric" value={draft} aria-label={`Stock ${product.name} taille ${size}`}
          onChange={(e) => setDraft(e.target.value.replace(/[^\d]/g, ''))}
          onFocus={(e) => e.target.select()}
          onBlur={() => commit(draft)}
          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
        <button type="button" onClick={() => commit(Number(draft) + 1)} aria-label={`Ajouter 1 en ${size}`}><Icon name="plus" size={15} /></button>
      </div>
    </div>
  );
}

export default function Stock() {
  const { products, categories, loading } = useAdminCatalog();
  const [params] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [only, setOnly] = useState('');
  const focusId = params.get('p');
  const focusRef = useRef(null);
  useEffect(() => {
    if (!loading && focusRef.current) focusRef.current.scrollIntoView({ block: 'center' });
  }, [loading]);

  const tracked = products.filter((p) => p.stock);
  const list = tracked.filter((p) => {
    if (cat && p.category !== cat) return false;
    if (only === 'alert' && !stockState(p)) return false;
    if (only === 'out' && stockState(p)?.label !== 'Rupture') return false;
    if (q && !`${p.name} ${p.brand}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  const units = tracked.reduce((s, p) => s + totalStock(p), 0);
  const alerts = tracked.filter((p) => stockState(p)).length;

  return (
    <div className="apage">
      <PageHead title="Stock" sub={loading ? 'Chargement…' : `${units} article${units > 1 ? 's' : ''} en stock · ${alerts} produit${alerts > 1 ? 's' : ''} à surveiller`} />
      <div className="afilters">
        <SearchBox value={q} onChange={setQ} placeholder="Rechercher un produit…" />
        <Select value={cat} onChange={setCat} label="Catégorie">
          <option value="">Toutes les catégories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </Select>
        <Select value={only} onChange={setOnly} label="Afficher">
          <option value="">Tous les produits</option>
          <option value="alert">Stock bas ou rupture</option>
          <option value="out">En rupture</option>
        </Select>
      </div>
      <p className="ahint-line">Touchez + ou −, ou tapez la quantité : c’est enregistré aussitôt. Le stock baisse tout seul quand une commande est confirmée.</p>

      {loading ? (
        <div className="astock" aria-busy="true">{Array.from({ length: 5 }, (_, i) => <div key={i} className="astock-row astock-row--skel"><span className="askel askel--line" /></div>)}</div>
      ) : list.length === 0 ? (
        tracked.length === 0
          ? <Empty icon="warehouse" title="Aucun produit" action={<Link to="/admin/produits?p=nouveau" className="abtn abtn--ink"><Icon name="plus" size={18} /> Ajouter un produit</Link>}>Le stock se règle par taille sur chaque produit.</Empty>
          : <Empty icon="search" title="Aucun produit ne correspond">Changez la recherche ou le filtre.</Empty>
      ) : (
        <ul className="astock">
          {list.map((p) => {
            const st = stockState(p);
            return (
              <li key={p.id} className={`astock-row${p.id === focusId ? ' is-focus' : ''}`} ref={p.id === focusId ? focusRef : undefined}>
                <Link to={`/admin/produits?p=${p.id}`} className="astock-row__id">
                  <span className="astock-row__thumb"><Photo id={p.images[0]} alt="" ratio={1.25} /></span>
                  <span>
                    <b>{p.name}</b>
                    <small>{p.brand || 'Sans marque'} · <span className="num">{totalStock(p)}</span> au total</small>
                    {st && <span className={`apill apill--${st.tone}`}>{st.label}</span>}
                  </span>
                </Link>
                <div className="astock-row__cells">
                  {p.sizes.map((s) => <Cell key={s} product={p} size={s} />)}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
