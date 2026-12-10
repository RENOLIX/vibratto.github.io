import { useEffect, useMemo, useRef } from 'react';
import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom';
import { categories, categoryBySlug, products } from '../data/products.js';
import ProductCard from '../components/ProductCard.jsx';
import { Icon, Photo } from '../components/ui.jsx';
import { useTitle } from '../lib/title.js';
import NotFound from './NotFound.jsx';
import { useCatalogVersion } from '../lib/catalog.js';

const SORTS = [
  { id: 'selection', label: 'Sélection' },
  { id: 'nouveautes', label: 'Nouveautés' },
  { id: 'prix-asc', label: 'Prix croissant' },
  { id: 'prix-desc', label: 'Prix décroissant' },
];
const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function useSorted(list, sort, q) {
  const version = useCatalogVersion(); // le catalogue Firebase remplit la liste après coup
  return useMemo(() => {
    let out = [...list];
    if (q) {
      const n = norm(q);
      out = out.filter((p) => norm(`${p.brand} ${p.name} ${p.category} ${p.colors.map((c) => c.name).join(' ')}`).includes(n));
    }
    if (sort === 'nouveautes') out.sort((a, b) => Number(!!b.isNew) - Number(!!a.isNew));
    if (sort === 'prix-asc') out.sort((a, b) => a.price - b.price);
    if (sort === 'prix-desc') out.sort((a, b) => b.price - a.price);
    return out;
  }, [list, sort, q, version]); // eslint-disable-line react-hooks/exhaustive-deps
}

function Toolbar({ count, params, setParams, withSearch }) {
  const sort = params.get('tri') || 'selection';
  const q = params.get('q') || '';
  const searchRef = useRef(null);
  useEffect(() => {
    if (params.get('focus') === 'recherche') searchRef.current?.focus();
  }, [params]);
  const set = (k, v) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    next.delete('focus');
    setParams(next, { replace: true });
  };
  return (
    <div className="toolbar">
      {withSearch && (
        <label className="search">
          <Icon name="search" size={18} />
          <span className="sr-only">Rechercher une pièce</span>
          <input ref={searchRef} type="search" placeholder="Rechercher : blazer, jean noir, basket…" value={q} onChange={(e) => set('q', e.target.value)} />
        </label>
      )}
      <span className="toolbar__count">{count} pièce{count > 1 ? 's' : ''}</span>
      <label className="select">
        <span className="sr-only">Trier</span>
        <select value={sort} onChange={(e) => set('tri', e.target.value === 'selection' ? '' : e.target.value)}>
          {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <Icon name="chevronDown" size={16} />
      </label>
    </div>
  );
}

function CatTabs({ active }) {
  return (
    <nav className="cat-tabs" aria-label="Catégories">
      <NavLink to="/boutique" end className="cat-tab">Tout</NavLink>
      {categories.map((c) => (
        <NavLink key={c.slug} to={`/categorie/${c.slug}`} className={`cat-tab${active === c.slug ? ' active' : ''}`}>{c.name}</NavLink>
      ))}
    </nav>
  );
}

export function Shop() {
  useTitle('Boutique');
  const [params, setParams] = useSearchParams();
  const list = useSorted(products, params.get('tri'), params.get('q'));
  return (
    <div className="page">
      <header className="page-head wrap">
        <nav className="crumbs" aria-label="Fil d’Ariane"><Link to="/">Accueil</Link><Icon name="chevronRight" size={14} /><span aria-current="page">Boutique</span></nav>
        <h1 className="page-title">La boutique</h1>
        <p className="page-lead">{products.length ? `Toute la collection VIBRATTO : ${products.length} pièce${products.length > 1 ? 's' : ''}.` : 'La nouvelle collection VIBRATTO arrive bientôt.'}</p>
      </header>
      <div className="wrap">
        <CatTabs />
        <Toolbar count={list.length} params={params} setParams={setParams} withSearch />
        {list.length ? (
          <div className="grid">{list.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} />)}</div>
        ) : (
          <div className="empty empty--page">
            {params.get('q') ? (
              <>
                <Icon name="search" size={30} stroke={1.2} />
                <p>Aucune pièce ne correspond à « {params.get('q')} ».</p>
                <button type="button" className="text-link" onClick={() => setParams({}, { replace: true })}>Effacer la recherche</button>
              </>
            ) : (
              <>
                <Icon name="bag" size={30} stroke={1.2} />
                <p>Revenez très vite, ou écrivez-nous pour savoir ce qui arrive en boutique.</p>
                <Link to="/contact" className="text-link">Nous contacter <Icon name="arrowRight" size={16} /></Link>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function Category() {
  const { slug } = useParams();
  const cat = categoryBySlug(slug);
  const [params, setParams] = useSearchParams();
  const version = useCatalogVersion();
  const base = useMemo(() => products.filter((p) => p.category === slug), [slug, version]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = useSorted(base, params.get('tri'), null);
  useTitle(cat ? cat.title : 'Introuvable');
  if (!cat) return <NotFound />;
  return (
    <div className="page">
      <header className="cat-hero">
        <Photo id={cat.image} alt="" ratio={0.5} sizes="100vw" eager className="cat-hero__img" />
        <div className="cat-hero__copy wrap">
          <nav className="crumbs crumbs--light" aria-label="Fil d’Ariane">
            <Link to="/">Accueil</Link><Icon name="chevronRight" size={14} /><Link to="/boutique">Boutique</Link><Icon name="chevronRight" size={14} /><span aria-current="page">{cat.name}</span>
          </nav>
          <h1 className="page-title">{cat.title}</h1>
          <p className="page-lead">{cat.line}</p>
        </div>
      </header>
      <div className="wrap">
        <CatTabs active={slug} />
        <Toolbar count={list.length} params={params} setParams={setParams} />
        {list.length ? (
          <div className="grid">{list.map((p, i) => <ProductCard key={p.id} product={p} eager={i < 4} />)}</div>
        ) : (
          <div className="empty empty--page">
            <Icon name="bag" size={30} stroke={1.2} />
            <p>Les nouvelles pièces arrivent bientôt dans cette catégorie.</p>
            <Link to="/boutique" className="text-link">Voir toute la boutique <Icon name="arrowRight" size={16} /></Link>
          </div>
        )}
      </div>
    </div>
  );
}
