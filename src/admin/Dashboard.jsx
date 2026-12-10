import { Link } from 'react-router-dom';
import { Photo } from '../components/ui.jsx';
import { formatDA } from '../lib/shop.js';
import { normalizeProduct } from '../lib/catalog.js';
import { stockOf, totalStock } from '../data/products.js';
import { millis, useCollection } from './data.js';
import { Empty, fmtDate, PageHead, StatusPill } from './kit.jsx';
import { Icon } from './icons.jsx';
import { useSession } from './session.jsx';

const DAY = 86_400_000;

export default function Dashboard() {
  const { staff } = useSession();
  const orders = useCollection('orders');
  const prods = useCollection('products');
  const loading = orders.loading || prods.loading;

  const list = orders.items.map((o) => ({ ...o, ms: millis(o.createdAt) })).sort((a, b) => b.ms - a.ms);
  const fresh = list.filter((o) => o.status === 'nouvelle');
  const toShip = list.filter((o) => o.status === 'confirmée');
  const products = prods.items.map((d) => normalizeProduct(d.id, d)).filter((p) => p.active);
  const out = products.filter((p) => p.stock && p.sizes.every((s) => stockOf(p, s) === 0));
  const low = products.filter((p) => p.stock && !out.includes(p) && p.sizes.some((s) => stockOf(p, s) > 0 && stockOf(p, s) <= 2));
  const noPhoto = products.filter((p) => p.images.length === 0);

  const now = Date.now();
  const startDay = new Date().setHours(0, 0, 0, 0);
  const today = list.filter((o) => o.ms >= startDay && o.status !== 'annulée');
  const week = list.filter((o) => o.ms >= now - 7 * DAY && !['annulée', 'retournée'].includes(o.status));
  const delivered30 = list.filter((o) => o.ms >= now - 30 * DAY && o.status === 'livrée');
  const hello = new Date().getHours() < 18 ? 'Bonjour' : 'Bonsoir';

  const todo = fresh.length + toShip.length + out.length + low.length + noPhoto.length;

  return (
    <div className="apage">
      <PageHead title={`${hello}${staff?.name ? `, ${staff.name.split(' ')[0]}` : ''}`}
        sub={loading ? 'Chargement…' : todo ? 'Voici ce qui attend aujourd’hui.' : 'Rien en attente : tout est à jour.'} />

      <dl className="aledger" aria-busy={loading}>
        <div><dt>Commandes aujourd’hui</dt><dd>{loading ? '–' : today.length}</dd></div>
        <div><dt>Sur 7 jours</dt><dd>{loading ? '–' : `${week.length} · ${formatDA(week.reduce((s, o) => s + (o.total || 0), 0))}`}</dd></div>
        <div><dt>Encaissé (livrées, 30 j)</dt><dd>{loading ? '–' : formatDA(delivered30.reduce((s, o) => s + (o.total || 0), 0))}</dd></div>
        <div><dt>Produits en ligne</dt><dd>{loading ? '–' : products.length}</dd></div>
      </dl>

      <div className="adash">
        <section className="apanel" aria-labelledby="todo-orders">
          <header className="apanel__head">
            <h2 id="todo-orders">Commandes à traiter</h2>
            <Link to="/admin/commandes" className="alink">Toutes les commandes <Icon name="arrowRight" size={16} /></Link>
          </header>
          {loading ? <SkeletonRows n={4} /> : fresh.length + toShip.length === 0 ? (
            <Empty icon="orders" title="Aucune commande en attente">Les nouvelles commandes du site arrivent ici en direct.</Empty>
          ) : (
            <ul className="arows">
              {[...fresh, ...toShip].slice(0, 8).map((o) => (
                <li key={o.id}>
                  <Link to={`/admin/commandes?o=${encodeURIComponent(o.id)}`} className="arow">
                    <span className="arow__main">
                      <b>{o.customer?.fullName || 'Client'}</b>
                      <small>{o.number || o.id} · {o.shipping?.wilaya || '—'} · {fmtDate(o.ms)}</small>
                    </span>
                    <span className="arow__side">
                      <span className="num">{formatDA(o.total || 0)}</span>
                      <StatusPill status={o.status}>{o.status === 'nouvelle' ? 'À appeler' : 'À expédier'}</StatusPill>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="apanel" aria-labelledby="todo-stock">
          <header className="apanel__head">
            <h2 id="todo-stock">Stock à surveiller</h2>
            <Link to="/admin/stock" className="alink">Gérer le stock <Icon name="arrowRight" size={16} /></Link>
          </header>
          {loading ? <SkeletonRows n={4} /> : out.length + low.length + noPhoto.length === 0 ? (
            <Empty icon="warehouse" title="Stock en ordre">Aucune rupture, aucun produit sans photo.</Empty>
          ) : (
            <ul className="arows">
              {[...out.map((p) => [p, 'Rupture', 'brick']), ...low.map((p) => [p, 'Stock bas', 'amber']), ...noPhoto.map((p) => [p, 'Sans photo', 'slate'])]
                .slice(0, 8).map(([p, why, tone]) => (
                  <li key={`${p.id}${why}`}>
                    <Link to={`/admin/${why === 'Sans photo' ? 'produits' : 'stock'}?p=${p.id}`} className="arow">
                      <span className="arow__thumb"><Photo id={p.images[0]} alt="" ratio={1.25} /></span>
                      <span className="arow__main">
                        <b>{p.name}</b>
                        <small>{p.brand || 'Sans marque'} · {p.stock ? `${totalStock(p)} en stock` : 'stock non suivi'}</small>
                      </span>
                      <span className={`apill apill--${tone}`}>{why}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export function SkeletonRows({ n = 3 }) {
  return (
    <ul className="arows" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <li key={i} className="arow arow--skel"><span className="askel askel--line" /><span className="askel askel--short" /></li>
      ))}
    </ul>
  );
}
