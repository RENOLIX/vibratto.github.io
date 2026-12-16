import { useCallback, useEffect, useRef, useState } from 'react';
import { BRANDS } from '../components/BrandMarquee.jsx';
import { Photo } from '../components/ui.jsx';
import { colorFromName, orderSizes, PALETTE, SIZE_SETS, slugify } from './catalog-presets.js';
import { deletePhotos, deleteProduct, saveProduct, uploadPhoto } from './data.js';
import { Btn, ConfirmBtn, Field, IconBtn, Sheet, useToast } from './kit.jsx';
import { Icon } from './icons.jsx';
import { useSession } from './session.jsx';

const blank = (categories) => ({
  name: '', brand: '', category: categories[0]?.id || '', price: '', compareAt: '', description: '', details: '',
  sizeType: 'vetements', sizes: [], stock: {}, colors: [], images: [], isNew: true, active: true,
});

function fromProduct(p) {
  const raw = p.raw || {};
  return {
    name: p.name, brand: p.brand, category: p.category, price: String(p.price || ''), compareAt: String(p.compareAt || raw.compareAt || ''), description: p.description,
    details: p.details.join('\n'), sizeType: raw.sizeType || guessType(p.sizes), sizes: p.sizes,
    stock: { ...(p.stock || {}) }, colors: p.colors.map((c) => ({ name: c.name, hex: c.hex || colorFromName(c.name) || '#999999' })),
    images: [...p.images], isNew: p.isNew, active: p.active,
  };
}

function guessType(sizes) {
  if (sizes.length === 1 && sizes[0] === 'Unique') return 'unique';
  const hit = Object.entries(SIZE_SETS).find(([, s]) => sizes.some((z) => s.sizes.includes(z)));
  return hit ? hit[0] : 'vetements';
}

export default function ProductEditor({ productId, product, products, categories, brands, onClose }) {
  const open = Boolean(productId);
  const isNew = productId === 'nouveau';
  if (!open) return null;
  if (!isNew && !product) {
    return (
      <Sheet open title="Produit" onClose={onClose} wide>
        <div className="aeditor-wait" aria-busy="true"><span className="askel askel--photo" /><span className="askel askel--line" /></div>
      </Sheet>
    );
  }
  return <EditorForm key={product?.id || 'new'} product={product} products={products} categories={categories} brands={brands} onClose={onClose} />;
}

function EditorForm({ product, products, categories, brands, onClose }) {
  const { me } = useSession();
  const toast = useToast();
  const [f, setF] = useState(() => (product ? fromProduct(product) : blank(categories)));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploads, setUploads] = useState([]); // { key, name, state: 'busy'|'error' }
  const [dirty, setDirty] = useState(false);
  const fresh = useRef([]); // photos envoyées pendant cette édition (supprimées si on annule)
  const removed = useRef([]); // photos retirées (supprimées à l'enregistrement)
  const fileInput = useRef(null);

  const set = useCallback((patch) => { setF((v) => ({ ...v, ...(typeof patch === 'function' ? patch(v) : patch) })); setDirty(true); }, []);

  // ---------- Photos ----------
  const addFiles = async (files) => {
    const list = [...files].slice(0, 12);
    for (const file of list) {
      const key = `${file.name}-${Math.random()}`;
      setUploads((u) => [...u, { key, name: file.name, state: 'busy' }]);
      try {
        const id = await uploadPhoto(file, me?.uid);
        fresh.current.push(id);
        set((v) => ({ images: [...v.images, id] }));
        setUploads((u) => u.filter((x) => x.key !== key));
      } catch (e) {
        setUploads((u) => u.map((x) => (x.key === key ? { ...x, state: 'error', why: e?.message === 'not-image' ? 'Pas une image' : e?.message === 'too-big' ? 'Image trop lourde' : 'Envoi échoué' } : x)));
      }
    }
  };
  const movePhoto = (i, d) => set((v) => {
    const images = [...v.images];
    const j = i + d;
    if (j < 0 || j >= images.length) return {};
    [images[i], images[j]] = [images[j], images[i]];
    return { images };
  });
  const removePhoto = (id) => {
    if (fresh.current.includes(id)) { deletePhotos([id]); fresh.current = fresh.current.filter((x) => x !== id); } else removed.current.push(id);
    set((v) => ({ images: v.images.filter((x) => x !== id) }));
  };

  // ---------- Tailles ----------
  const toggleSize = (s) => set((v) => {
    const has = v.sizes.includes(s);
    const sizes = has ? v.sizes.filter((x) => x !== s) : orderSizes([...v.sizes, s], v.sizeType);
    const stock = { ...v.stock };
    if (has) delete stock[s]; else stock[s] = stock[s] ?? 0;
    return { sizes, stock };
  });
  const [custom, setCustom] = useState('');
  const addCustom = () => {
    const s = custom.trim().toUpperCase().replace(/\s+/g, ' ');
    if (!s) return;
    if (!f.sizes.includes(s)) toggleSize(s);
    setCustom('');
  };
  const switchType = (t) => set((v) => {
    if (t === 'unique') return { sizeType: t, sizes: ['Unique'], stock: { Unique: v.stock.Unique ?? Object.values(v.stock).reduce((a, b) => a + (Number(b) || 0), 0) } };
    const keep = v.sizes.filter((s) => s !== 'Unique');
    const stock = { ...v.stock };
    delete stock.Unique;
    return { sizeType: t, sizes: keep, stock };
  });
  const setStockOf = (s, n) => set((v) => ({ stock: { ...v.stock, [s]: n === '' ? '' : Math.max(0, Math.min(9999, Math.round(Number(n) || 0))) } }));

  // ---------- Couleurs ----------
  const [colorText, setColorText] = useState('');
  const guess = colorFromName(colorText);
  const addColor = (name, hex) => {
    const n = name.trim().replace(/^\w/, (c) => c.toUpperCase());
    if (!n) return;
    if (f.colors.some((c) => c.name.toLowerCase() === n.toLowerCase())) { setColorText(''); return; }
    set((v) => ({ colors: [...v.colors, { name: n, hex: hex || colorFromName(n) || '#8d8f93' }] }));
    setColorText('');
  };

  // ---------- Enregistrer ----------
  const validate = () => {
    const e = {};
    if (f.name.trim().length < 2) e.name = 'Donnez un nom au produit.';
    if (!(Number(f.price) > 0)) e.price = 'Indiquez un prix en DA.';
    if (f.compareAt && Number(f.compareAt) <= Number(f.price)) e.compareAt = 'Le prix barré doit être plus élevé que le prix.';
    if (!f.category) e.category = 'Choisissez une catégorie.';
    if (f.sizes.length === 0) e.sizes = 'Cochez au moins une taille (ou « Taille unique »).';
    if (uploads.some((u) => u.state === 'busy')) e.images = 'Attendez la fin de l’envoi des photos.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) { toast('Il manque des informations : voir les champs en rouge.', 'error'); return; }
    setSaving(true);
    const base = slugify(`${f.brand} ${f.name}`) || 'produit';
    let slug = base;
    let n = 2;
    while (products.some((p) => p.slug === slug && p.id !== product?.id)) { slug = `${base}-${n}`; n += 1; }
    const stock = {};
    f.sizes.forEach((s) => { stock[s] = Math.max(0, Number(f.stock[s]) || 0); });
    const data = {
      name: f.name.trim(), brand: f.brand.trim(), category: f.category, price: Math.round(Number(f.price)),
      compareAt: Number(f.compareAt) > Number(f.price) ? Math.round(Number(f.compareAt)) : null,
      description: f.description.trim(), details: f.details.split('\n').map((x) => x.trim()).filter(Boolean),
      sizeType: f.sizeType, sizes: f.sizes, stock, colors: f.colors, images: f.images,
      isNew: f.isNew, active: f.active, slug,
      createdAt: product?.raw?.createdAt || null,
    };
    if (!data.createdAt) delete data.createdAt;
    try {
      await saveProduct(product?.id, data, me);
      await deletePhotos(removed.current);
      fresh.current = [];
      toast(product ? 'Produit mis à jour.' : 'Produit ajouté : il est en ligne.');
      onClose();
    } catch {
      toast('Enregistrement impossible. Vérifiez la connexion et réessayez.', 'error');
      setSaving(false);
    }
  };

  const cancel = () => {
    if (saving) return;
    if (fresh.current.length) deletePhotos(fresh.current);
    onClose();
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteProduct(product);
      toast('Produit supprimé.');
      onClose();
    } catch {
      toast('Suppression impossible. Réessayez.', 'error');
      setDeleting(false);
    }
  };

  const total = f.sizes.reduce((s, z) => s + (Number(f.stock[z]) || 0), 0);
  const set_ = SIZE_SETS[f.sizeType];
  const customSizes = f.sizes.filter((s) => !set_.sizes.includes(s));

  return (
    <Sheet open wide onClose={cancel} locked={saving}
      title={product ? product.name : 'Nouveau produit'}
      sub={product ? `${product.brand || 'Sans marque'} · modifié en direct sur le site après enregistrement` : 'Il apparaît sur le site dès l’enregistrement.'}
      footer={(
        <>
          {product && <ConfirmBtn onConfirm={remove} busy={deleting} confirmLabel="Oui, supprimer">Supprimer</ConfirmBtn>}
          <span className="asheet__spacer" />
          <Btn variant="line" onClick={cancel} disabled={saving}>Annuler</Btn>
          <Btn icon="check" onClick={save} busy={saving}>{product ? 'Enregistrer' : 'Ajouter le produit'}</Btn>
        </>
      )}>
      <div className="aform">
        {/* Photos */}
        <section className="aform__block" aria-labelledby="ph-t">
          <header className="aform__head">
            <h3 id="ph-t">Photos</h3>
            <p>La première est la photo principale. Depuis un téléphone, vous pouvez prendre la photo directement.</p>
          </header>
          <div className="aphotos">
            {f.images.map((id, i) => (
              <figure key={id} className="aphoto">
                <Photo id={id} alt={`Photo ${i + 1}`} ratio={1.25} />
                {i === 0 && <span className="aphoto__main">Principale</span>}
                <span className="aphoto__tools">
                  <IconBtn icon="chevronLeft" label="Avancer la photo" onClick={() => movePhoto(i, -1)} disabled={i === 0} />
                  <IconBtn icon="chevronRight" label="Reculer la photo" onClick={() => movePhoto(i, 1)} disabled={i === f.images.length - 1} />
                  <IconBtn icon="trash" label="Retirer la photo" className="aicon--danger" onClick={() => removePhoto(id)} />
                </span>
              </figure>
            ))}
            {uploads.map((u) => (
              <figure key={u.key} className={`aphoto aphoto--up${u.state === 'error' ? ' is-error' : ''}`}>
                {u.state === 'busy' ? <span className="aphoto__spin" aria-label={`Envoi de ${u.name}`} /> : (
                  <span className="aphoto__err">
                    <Icon name="alert" size={20} /><small>{u.why}</small>
                    <button type="button" className="alink" onClick={() => setUploads((x) => x.filter((y) => y.key !== u.key))}>Fermer</button>
                  </span>
                )}
              </figure>
            ))}
            <button type="button" className="aphoto aphoto--add" onClick={() => fileInput.current?.click()}>
              <Icon name="imagePlus" size={26} stroke={1.4} />
              <span>Ajouter des photos</span>
              <small>Carrées de préférence (ex : 500 × 500), affichées en entier</small>
            </button>
            <input ref={fileInput} type="file" accept="image/*" multiple hidden
              onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          </div>
          {errors.images && <p className="afield__error" role="alert">{errors.images}</p>}
        </section>

        {/* Infos */}
        <section className="aform__block" aria-labelledby="in-t">
          <header className="aform__head"><h3 id="in-t">Informations</h3></header>
          <div className="agrid2">
            <Field label="Nom du produit" error={errors.name} className="span2">
              {(id) => <input id={id} className="ainput" value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ex : Veste en cuir Biker" />}
            </Field>
            <Field label="Marque" optional hint="Choisissez dans la liste ou tapez les premières lettres.">
              {(id) => <BrandPicker id={id} value={f.brand} onChange={(brand) => set({ brand })} extra={brands} />}
            </Field>
            <Field label="Catégorie" error={errors.category}>
              {(id) => (
                <span className="aselect aselect--field">
                  <select id={id} value={f.category} onChange={(e) => set({ category: e.target.value })}>
                    {categories.length === 0 && <option value="">Aucune catégorie : créez-en une</option>}
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                  <Icon name="chevronDown" size={15} />
                </span>
              )}
            </Field>
            <Field label="Prix" error={errors.price}>
              {(id) => (
                <span className="ainput-unit">
                  <input id={id} className="ainput num" inputMode="numeric" value={f.price}
                    onChange={(e) => set({ price: e.target.value.replace(/[^\d]/g, '') })} placeholder="0" />
                  <span>DA</span>
                </span>
              )}
            </Field>
            <Field label="Prix barré" optional error={errors.compareAt}
              hint={Number(f.compareAt) > Number(f.price) && Number(f.price) > 0
                ? `Affiché barré sur le site : -${Math.round((1 - Number(f.price) / Number(f.compareAt)) * 100)} %`
                : 'Ancien prix, affiché barré à côté du prix (promotion).'}>
              {(id) => (
                <span className="ainput-unit">
                  <input id={id} className="ainput num" inputMode="numeric" value={f.compareAt}
                    onChange={(e) => set({ compareAt: e.target.value.replace(/[^\d]/g, '') })} placeholder="0" />
                  <span>DA</span>
                </span>
              )}
            </Field>
            <div className="aswitches">
              <label className="aswitch"><input type="checkbox" checked={f.active} onChange={(e) => set({ active: e.target.checked })} /><span className="aswitch__ui" /> En ligne sur le site</label>
              <label className="aswitch"><input type="checkbox" checked={f.isNew} onChange={(e) => set({ isNew: e.target.checked })} /><span className="aswitch__ui" /> Marqué « Nouveau »</label>
            </div>
            <Field label="Description" optional className="span2">
              {(id) => <textarea id={id} className="ainput" rows={4} value={f.description} onChange={(e) => set({ description: e.target.value })} placeholder="Coupe, matière, comment la porter…" />}
            </Field>
            <Field label="Détails" optional hint="Un détail par ligne : matière, coupe, entretien…" className="span2">
              {(id) => <textarea id={id} className="ainput" rows={3} value={f.details} onChange={(e) => set({ details: e.target.value })} placeholder={'Cuir d’agneau\nCoupe ajustée'} />}
            </Field>
          </div>
        </section>

        {/* Tailles et stock */}
        <section className="aform__block" aria-labelledby="sz-t">
          <header className="aform__head">
            <h3 id="sz-t">Tailles et stock</h3>
            <p>Cochez les tailles proposées, puis indiquez la quantité de chacune. Une taille à 0 s’affiche « épuisée ».</p>
          </header>
          <div className="aseg" role="radiogroup" aria-label="Type de tailles">
            {Object.entries(SIZE_SETS).map(([k, s]) => (
              <button key={k} type="button" role="radio" aria-checked={f.sizeType === k} className={`aseg__btn${f.sizeType === k ? ' is-on' : ''}`} onClick={() => switchType(k)}>
                {s.label}
              </button>
            ))}
          </div>
          <p className="afield__hint">{set_.hint}</p>
          {f.sizeType !== 'unique' && (
            <div className="asizes">
              {set_.sizes.map((s) => (
                <button key={s} type="button" className={`asize${f.sizes.includes(s) ? ' is-on' : ''}`} aria-pressed={f.sizes.includes(s)} onClick={() => toggleSize(s)}>{s}</button>
              ))}
              {customSizes.map((s) => (
                <button key={s} type="button" className="asize is-on is-custom" aria-pressed="true" onClick={() => toggleSize(s)} title="Taille ajoutée à la main : cliquer pour retirer">{s}</button>
              ))}
              <span className="asize-add">
                <input className="ainput" value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Autre (ex : 48,5)"
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } }} aria-label="Ajouter une taille ou pointure" maxLength={12} />
                <IconBtn icon="plus" label="Ajouter cette taille" onClick={addCustom} />
              </span>
            </div>
          )}
          {errors.sizes && <p className="afield__error" role="alert">{errors.sizes}</p>}
          {f.sizes.length > 0 && (
            <div className="astock-grid">
              {f.sizes.map((s) => (
                <label key={s} className={`astock-cell${Number(f.stock[s]) === 0 ? ' is-zero' : ''}`}>
                  <span>{s === 'Unique' ? 'Taille unique' : s}</span>
                  <input className="ainput num" inputMode="numeric" value={f.stock[s] ?? ''} onChange={(e) => setStockOf(s, e.target.value.replace(/[^\d]/g, ''))}
                    onFocus={(e) => e.target.select()} aria-label={`Stock taille ${s}`} />
                </label>
              ))}
              <p className="astock-total">Total <b className="num">{total}</b>{total === 0 && <span className="apill apill--brick">Affiché épuisé</span>}</p>
            </div>
          )}
        </section>

        {/* Couleurs */}
        <section className="aform__block" aria-labelledby="co-t">
          <header className="aform__head">
            <h3 id="co-t">Couleurs</h3>
            <p>Écrivez le nom d’une couleur : la teinte se met toute seule. Ou choisissez dans la palette.</p>
          </header>
          <div className="acolor-input">
            <span className="acolor-input__dot" style={{ background: guess || 'transparent' }} data-empty={!guess || undefined} aria-hidden="true" />
            <input className="ainput" value={colorText} onChange={(e) => setColorText(e.target.value)} placeholder="Ex : bleu marine, camel, vert kaki…"
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addColor(colorText, guess); } }} aria-label="Nom de la couleur" />
            <Btn variant="line" icon="plus" onClick={() => addColor(colorText, guess)} disabled={!colorText.trim()}>Ajouter</Btn>
          </div>
          <div className="apalette" aria-label="Palette">
            {PALETTE.map((c) => (
              <button key={c.name} type="button" className="apalette__sw" style={{ '--sw': c.hex }} onClick={() => addColor(c.name, c.hex)} title={c.name} aria-label={`Ajouter ${c.name}`} />
            ))}
          </div>
          {f.colors.length > 0 ? (
            <ul className="acolors">
              {f.colors.map((c, i) => (
                <li key={c.name} className="acolor">
                  <label className="acolor__sw" style={{ '--sw': c.hex }} title="Ajuster la teinte">
                    <input type="color" value={c.hex} onChange={(e) => set((v) => ({ colors: v.colors.map((x, j) => (j === i ? { ...x, hex: e.target.value } : x)) }))} aria-label={`Teinte de ${c.name}`} />
                  </label>
                  <span>{c.name}</span>
                  <button type="button" className="acolor__x" onClick={() => set((v) => ({ colors: v.colors.filter((_, j) => j !== i) }))} aria-label={`Retirer ${c.name}`}><Icon name="x" size={14} /></button>
                </li>
              ))}
            </ul>
          ) : <p className="afield__hint">Aucune couleur : le choix de couleur n’apparaîtra pas sur la fiche.</p>}
        </section>
        {dirty && <p className="aform__dirty">Modifications non enregistrées</p>}
      </div>
    </Sheet>
  );
}

// ---------- Marque : liste déroulante avec recherche (marques du bandeau + celles déjà utilisées) ----------
const fold = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function BrandPicker({ id, value, onChange, extra }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [query, setQuery] = useState(null); // null = on affiche toute la liste
  const box = useRef(null);
  const list = useRef(null);
  const all = [...new Set([...BRANDS.map((b) => b.name), ...extra])].sort((a, b) => a.localeCompare(b, 'fr'));
  const q = fold(query ?? '').trim();
  const options = q
    ? [...all.filter((b) => fold(b).startsWith(q)), ...all.filter((b) => !fold(b).startsWith(q) && fold(b).includes(q))]
    : all;

  useEffect(() => {
    if (!open) return undefined;
    const out = (e) => { if (!box.current?.contains(e.target)) { setOpen(false); setQuery(null); } };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, [open]);
  useEffect(() => { list.current?.children[active]?.scrollIntoView({ block: 'nearest' }); }, [active, open]);

  const pick = (b) => { onChange(b); setOpen(false); setQuery(null); };
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, options.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter' && open) { e.preventDefault(); if (options[active]) pick(options[active]); else setOpen(false); }
    else if (e.key === 'Escape' && open) { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setOpen(false); setQuery(null); }
  };

  return (
    <div className="acombo" ref={box}>
      <div className="acombo__field">
        <input id={id} className="ainput" value={value} role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
          autoComplete="off" placeholder="Choisir ou taper une marque"
          aria-activedescendant={open && options[active] ? `${id}-o${active}` : undefined}
          onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onKeyDown={onKey}
          onChange={(e) => { onChange(e.target.value); setQuery(e.target.value); setActive(0); setOpen(true); }} />
        <button type="button" className="acombo__toggle" tabIndex={-1} aria-label="Afficher toutes les marques"
          onClick={() => { setQuery(null); setOpen((o) => !o); }}>
          <Icon name="chevronDown" size={16} />
        </button>
      </div>
      {open && (
        <ul className="acombo__list" id={`${id}-list`} role="listbox" ref={list}>
          {options.map((b, i) => (
            <li key={b} id={`${id}-o${i}`} role="option" aria-selected={b === value}
              className={`acombo__opt${i === active ? ' is-active' : ''}${b === value ? ' is-on' : ''}`}
              onPointerDown={(e) => e.preventDefault()} onClick={() => pick(b)} onMouseEnter={() => setActive(i)}>
              {b}{b === value && <Icon name="check" size={16} />}
            </li>
          ))}
          {options.length === 0 && (
            <li className="acombo__empty">Nouvelle marque : « {query} » sera enregistrée telle quelle.</li>
          )}
        </ul>
      )}
    </div>
  );
}
