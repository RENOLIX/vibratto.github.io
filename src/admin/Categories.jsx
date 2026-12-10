import { useRef, useState } from 'react';
import { Photo } from '../components/ui.jsx';
import { slugify } from './catalog-presets.js';
import { deleteCategory, deletePhotos, reorderCategories, saveCategory, uploadPhoto } from './data.js';
import { Btn, ConfirmBtn, Empty, Field, IconBtn, PageHead, Sheet, useToast } from './kit.jsx';
import { Icon } from './icons.jsx';
import { useSession } from './session.jsx';
import { useAdminCatalog } from './Products.jsx';

export default function Categories() {
  const { categories, products, loading } = useAdminCatalog();
  const toast = useToast();
  const [edit, setEdit] = useState(null); // null | 'new' | category
  const count = (slug) => products.filter((p) => p.category === slug).length;

  const move = async (i, d) => {
    const list = [...categories];
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    try { await reorderCategories(list.map((c) => ({ slug: c.id }))); } catch { toast('Ordre non enregistré.', 'error'); }
  };

  return (
    <div className="apage">
      <PageHead title="Catégories" sub="Elles s’affichent dans le menu et sur l’accueil du site, dans cet ordre.">
        <Btn icon="plus" onClick={() => setEdit('new')}>Nouvelle catégorie</Btn>
      </PageHead>
      {loading ? (
        <div className="acats" aria-busy="true">{Array.from({ length: 4 }, (_, i) => <div key={i} className="acat acat--skel"><span className="askel askel--photo" /></div>)}</div>
      ) : categories.length === 0 ? (
        <Empty icon="layers" title="Aucune catégorie" action={<Btn icon="plus" onClick={() => setEdit('new')}>Créer une catégorie</Btn>}>Sans catégorie, le site affiche les catégories de départ.</Empty>
      ) : (
        <ul className="acats">
          {categories.map((c, i) => (
            <li key={c.id} className="acat">
              <button type="button" className="acat__open" onClick={() => setEdit(c)} aria-label={`Modifier ${c.name}`}>
                <span className="acat__photo"><Photo id={c.image} alt="" ratio={1.25} sizes="(min-width: 900px) 22vw, 45vw" /></span>
                <span className="acat__name">{c.name}</span>
              </button>
              <div className="acat__bar">
                <span className="num">{count(c.id)} produit{count(c.id) > 1 ? 's' : ''}</span>
                <span className="acat__tools">
                  <IconBtn icon="chevronLeft" label="Placer avant" onClick={() => move(i, -1)} disabled={i === 0} />
                  <IconBtn icon="chevronRight" label="Placer après" onClick={() => move(i, 1)} disabled={i === categories.length - 1} />
                  <IconBtn icon="pencil" label="Modifier" onClick={() => setEdit(c)} />
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <CategorySheet key={edit === 'new' ? 'new' : edit.id} cat={edit === 'new' ? null : edit} order={categories.length}
          taken={categories.map((c) => c.id)} used={edit === 'new' ? 0 : count(edit.id)} onClose={() => setEdit(null)} />
      )}
    </div>
  );
}

function CategorySheet({ cat, order, taken, used, onClose }) {
  const { me } = useSession();
  const toast = useToast();
  const [name, setName] = useState(cat?.name || '');
  const [title, setTitle] = useState(cat?.title || '');
  const [line, setLine] = useState(cat?.line || '');
  const [image, setImage] = useState(cat?.image || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fresh = useRef([]);
  const input = useRef(null);

  const pick = async (file) => {
    if (!file) return;
    setUploading(true);
    try {
      const id = await uploadPhoto(file, me?.uid);
      fresh.current.push(id);
      setImage(id);
    } catch {
      toast('Photo non envoyée. Essayez une autre image.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (name.trim().length < 2) { setError('Donnez un nom à la catégorie.'); return; }
    if (!image) { setError('Ajoutez une photo : elle illustre la catégorie sur le site.'); return; }
    let slug = cat?.id;
    if (!slug) {
      const base = slugify(name) || 'categorie';
      slug = base;
      let n = 2;
      while (taken.includes(slug)) { slug = `${base}-${n}`; n += 1; }
    }
    setSaving(true);
    try {
      await saveCategory(slug, { name: name.trim(), title: title.trim() || name.trim(), line: line.trim(), image, ...(cat ? {} : { order }) });
      const unused = fresh.current.filter((x) => x !== image);
      if (cat?.image && cat.image !== image) unused.push(cat.image);
      deletePhotos(unused);
      toast(cat ? 'Catégorie mise à jour.' : 'Catégorie ajoutée au site.');
      onClose();
    } catch {
      toast('Enregistrement impossible. Réessayez.', 'error');
      setSaving(false);
    }
  };
  const cancel = () => { deletePhotos(fresh.current); onClose(); };
  const remove = async () => {
    try {
      await deleteCategory(cat.id);
      deletePhotos([cat.image]);
      toast('Catégorie supprimée.');
      onClose();
    } catch { toast('Suppression impossible.', 'error'); }
  };

  return (
    <Sheet open onClose={cancel} locked={saving} title={cat ? cat.name : 'Nouvelle catégorie'} sub={cat ? `/categorie/${cat.id}` : 'Elle apparaît dans le menu du site dès l’enregistrement.'}
      footer={(
        <>
          {cat && <ConfirmBtn onConfirm={remove} confirmLabel={used ? `Supprimer (${used} produit${used > 1 ? 's' : ''} sans catégorie)` : 'Oui, supprimer'}>Supprimer</ConfirmBtn>}
          <span className="asheet__spacer" />
          <Btn variant="line" onClick={cancel} disabled={saving}>Annuler</Btn>
          <Btn icon="check" onClick={save} busy={saving} disabled={uploading}>Enregistrer</Btn>
        </>
      )}>
      <div className="aform">
        <section className="aform__block">
          <button type="button" className={`acat-photo${image ? '' : ' is-empty'}`} onClick={() => input.current?.click()} disabled={uploading}>
            {uploading ? <span className="aphoto__spin" aria-label="Envoi de la photo" /> : image ? <Photo id={image} alt="" ratio={1.25} /> : (
              <span className="acat-photo__empty"><Icon name="imagePlus" size={28} stroke={1.4} /><span>Ajouter la photo</span></span>
            )}
            {image && !uploading && <span className="acat-photo__change"><Icon name="image" size={16} /> Changer la photo</span>}
          </button>
          <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
        </section>
        <section className="aform__block">
          <Field label="Nom" hint="Affiché dans le menu. Ex : Vestes">
            {(id) => <input id={id} className="ainput" value={name} onChange={(e) => { setName(e.target.value); setError(''); }} />}
          </Field>
          <Field label="Titre de la page" optional hint="Ex : Vestes & blousons">
            {(id) => <input id={id} className="ainput" value={title} onChange={(e) => setTitle(e.target.value)} />}
          </Field>
          <Field label="Phrase d’accroche" optional>
            {(id) => <textarea id={id} className="ainput" rows={2} value={line} onChange={(e) => setLine(e.target.value)} placeholder="Une ligne sous le titre de la catégorie." />}
          </Field>
          {error && <p className="afield__error" role="alert">{error}</p>}
        </section>
      </div>
    </Sheet>
  );
}
