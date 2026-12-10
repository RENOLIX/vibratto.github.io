import { useEffect, useMemo, useState } from 'react';
import { WILAYAS } from '../data/algeria.js';
import { defaultRate } from '../lib/shop.js';
import { saveShipping, useDocument } from './data.js';
import { Btn, PageHead, SearchBox, useToast } from './kit.jsx';
import { SkeletonRows } from './Dashboard.jsx';

const toField = (v) => (v === null || v === undefined || v === '' ? '' : String(v));
const toValue = (v) => (v === '' ? null : Math.max(0, Math.round(Number(v) || 0)));

function initial(rates) {
  const out = {};
  WILAYAS.forEach((w) => {
    const r = rates?.[w.code] || defaultRate(w.code);
    out[w.code] = { domicile: toField(r.domicile), bureau: toField(r.bureau) };
  });
  return out;
}

export default function Shipping() {
  const { data, loading } = useDocument('settings/shipping');
  const toast = useToast();
  const [rates, setRates] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState('');
  const [bulk, setBulk] = useState({ domicile: '', bureau: '' });

  useEffect(() => { if (!loading && !dirty) setRates(initial(data?.rates)); }, [loading, data]); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => WILAYAS.filter((w) => !q || `${w.code} ${w.name} ${w.ar}`.toLowerCase().includes(q.toLowerCase())), [q]);
  const set = (code, mode, v) => { setRates((r) => ({ ...r, [code]: { ...r[code], [mode]: v.replace(/[^\d]/g, '') } })); setDirty(true); };
  const applyBulk = () => {
    setRates((r) => {
      const next = { ...r };
      shown.forEach((w) => {
        next[w.code] = {
          domicile: bulk.domicile !== '' ? bulk.domicile : next[w.code].domicile,
          bureau: bulk.bureau !== '' ? bulk.bureau : next[w.code].bureau,
        };
      });
      return next;
    });
    setDirty(true);
    toast(`Tarifs appliqués à ${shown.length} wilaya${shown.length > 1 ? 's' : ''}. Pensez à enregistrer.`);
  };
  const save = async () => {
    setSaving(true);
    const out = {};
    Object.entries(rates).forEach(([code, r]) => { out[code] = { domicile: toValue(r.domicile), bureau: toValue(r.bureau) }; });
    try {
      await saveShipping(out);
      setDirty(false);
      toast('Tarifs enregistrés : le formulaire de commande est à jour.');
    } catch {
      toast('Tarifs non enregistrés. Réessayez.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="apage">
      <PageHead title="Livraison" sub="Prix payés par le client selon sa wilaya. Laissez une case vide si le mode n’est pas proposé ; 0 = livraison offerte.">
        <Btn icon="check" onClick={save} busy={saving} disabled={!dirty}>{dirty ? 'Enregistrer les tarifs' : 'Tarifs enregistrés'}</Btn>
      </PageHead>

      <div className="abulk">
        <SearchBox value={q} onChange={setQ} placeholder="Filtrer : code ou nom de wilaya" />
        <div className="abulk__apply">
          <span>Appliquer {q ? `aux ${shown.length} wilayas filtrées` : 'à toutes les wilayas'}</span>
          <label className="ainput-unit ainput-unit--sm"><input className="ainput num" inputMode="numeric" placeholder="Domicile" value={bulk.domicile} onChange={(e) => setBulk((b) => ({ ...b, domicile: e.target.value.replace(/[^\d]/g, '') }))} aria-label="Prix domicile à appliquer" /><span>DA</span></label>
          <label className="ainput-unit ainput-unit--sm"><input className="ainput num" inputMode="numeric" placeholder="Bureau" value={bulk.bureau} onChange={(e) => setBulk((b) => ({ ...b, bureau: e.target.value.replace(/[^\d]/g, '') }))} aria-label="Prix bureau à appliquer" /><span>DA</span></label>
          <Btn variant="line" onClick={applyBulk} disabled={bulk.domicile === '' && bulk.bureau === ''}>Appliquer</Btn>
        </div>
      </div>

      {!rates ? <SkeletonRows n={8} /> : (
        <div className="aship" role="table" aria-label="Tarifs par wilaya">
          <div className="aship__head" role="row"><span role="columnheader">Wilaya</span><span role="columnheader">À domicile</span><span role="columnheader">Bureau / point relais</span></div>
          {shown.map((w) => (
            <div key={w.code} className="aship__row" role="row">
              <span role="cell" className="aship__name"><b className="num">{w.code}</b> {w.name}<small lang="ar">{w.ar}</small></span>
              {['domicile', 'bureau'].map((m) => (
                <span role="cell" key={m}>
                  <label className={`ainput-unit${rates[w.code][m] === '' ? ' is-off' : ''}`}>
                    <input className="ainput num" inputMode="numeric" value={rates[w.code][m]} placeholder="Non proposé"
                      onChange={(e) => set(w.code, m, e.target.value)} aria-label={`${w.name}, ${m === 'domicile' ? 'à domicile' : 'au bureau'}`} />
                    <span>DA</span>
                  </label>
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
      {dirty && <div className="asavebar"><span>Modifications non enregistrées</span><Btn icon="check" onClick={save} busy={saving}>Enregistrer</Btn></div>}
    </div>
  );
}
