import { useEffect, useState } from 'react';
import { useDesk } from '../App';
import { api, formData } from '../lib/api';
import { Head, Empty } from '../components/bits';

// Packages, rooms and extras: what guests can book, and what it costs.
export default function Catalogue() {
  const { cat, loadCatalogue, setCat, toast, fail } = useDesk();
  const [ready, setReady] = useState(false);
  const [added, setAdded] = useState(0);            // resets the "add" forms after a save

  useEffect(() => { loadCatalogue().then(() => setReady(true)).catch(fail); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  if (!ready) return <Empty>Paddling out…</Empty>;

  function save(kind, isNew) {
    return (e) => {
      e.preventDefault();
      const d = formData(e.currentTarget);
      if (d.features != null) d.features = d.features.split('\n').map((s) => s.trim()).filter(Boolean);
      d.sort = Number(d.sort) || 0;
      api('PUT', '/api/admin/catalogue/' + kind, d)
        .then((c) => { setCat(c); toast((d.name || 'Item') + ' saved'); if (isNew) setAdded((n) => n + 1); })
        .catch(fail);
    };
  }

  return (
    <>
      <Head script="What guests can book, and what it costs" title="Prices" />
      <p className="muted" style={{ maxWidth: 640 }}>
        Changes apply to new bookings. Bookings already made keep the price they were made at.
        Switch something off instead of deleting it; codes cannot change once saved.
      </p>
      <section className="section">
        <h3 className="label">Packages</h3>
        {cat.packages.map((p) => <PackageRow key={p.id} p={p} onSave={save('packages')} />)}
        <PackageRow key={'new' + added} onSave={save('packages', true)} />
      </section>
      <section className="section">
        <h3 className="label">Rooms</h3>
        <p className="muted">“How many” is beds for a shared room and rooms for a private one; “sleeps” is guests per bed or room. The supplement is per bed or room per night, on top of the package.</p>
        {cat.rooms.map((r) => <RoomRow key={r.id} r={r} onSave={save('rooms')} />)}
        <RoomRow key={'new' + added} onSave={save('rooms', true)} />
      </section>
      <section className="section">
        <h3 className="label">Extras and lessons</h3>
        {cat.extras.map((x) => <ExtraRow key={x.id} x={x} onSave={save('extras')} />)}
        <ExtraRow key={'new' + added} onSave={save('extras', true)} />
      </section>
    </>
  );
}

function IdField({ item, placeholder }) {
  return item
    ? <label>Code<input name="id" readOnly value={item.id} /></label>
    : <label>Code<input name="id" required pattern="[a-z0-9][a-z0-9-]*" placeholder={placeholder} /></label>;
}
const Active = ({ item }) => <label className="check"><input type="checkbox" name="active" defaultChecked={!item || item.active} />On</label>;
const Item = ({ item, children }) => <div className={'cat-item' + (item && !item.active ? ' off' : '')}>{children}</div>;

function PackageRow({ p, onSave }) {
  return (
    <Item item={p}>
      <form className="form" onSubmit={onSave}>
        {!p && <p className="script">Add a package</p>}
        <div className="cat-row">
          <IdField item={p} placeholder="surf-yoga" />
          <label>Name<input name="name" required defaultValue={p ? p.name : ''} /></label>
          <label>Nights<input name="nights" type="number" min="1" data-num required defaultValue={p ? p.nights : 7} /></label>
          <label>Sessions<input name="sessions" type="number" min="0" data-num defaultValue={p ? p.sessions : 0} /></label>
          <label>Price pp<input name="price" type="number" min="0" step="0.01" data-num required defaultValue={p ? p.price : ''} /></label>
          <label>Order<input name="sort" type="number" data-num defaultValue={p ? p.sort : 9} /></label>
          <Active item={p} />
        </div>
        <div className="grid2">
          <label>Short description<textarea name="summary" rows="3" defaultValue={p ? p.summary : ''} /></label>
          <label>What is included, one per line<textarea name="features" rows="3" defaultValue={p ? p.features.join('\n') : ''} /></label>
        </div>
        <button className="btn btn-black small" type="submit">{p ? 'Save' : 'Add package'}</button>
      </form>
    </Item>
  );
}

function RoomRow({ r, onSave }) {
  return (
    <Item item={r}>
      <form className="form" onSubmit={onSave}>
        {!r && <p className="script">Add a room type</p>}
        <div className="cat-row rooms-row">
          <IdField item={r} placeholder="tree-house" />
          <label>Name<input name="name" required defaultValue={r ? r.name : ''} /></label>
          <label>How many<input name="units" type="number" min="0" data-num required defaultValue={r ? r.units : 1} /></label>
          <label>Sleeps<input name="sleeps" type="number" min="1" data-num required defaultValue={r ? r.sleeps : 2} /></label>
          <label>Supplement<input name="supplement" type="number" min="0" step="0.01" data-num defaultValue={r ? r.supplement : 0} /></label>
          <label>Order<input name="sort" type="number" data-num defaultValue={r ? r.sort : 9} /></label>
          <Active item={r} />
        </div>
        <label>Short description<input name="summary" defaultValue={r ? r.summary : ''} /></label>
        <button className="btn btn-black small" type="submit">{r ? 'Save' : 'Add room'}</button>
      </form>
    </Item>
  );
}

function ExtraRow({ x, onSave }) {
  return (
    <Item item={x}>
      <form className="form" onSubmit={onSave}>
        {!x && <p className="script">Add an extra</p>}
        <div className="cat-row extras-row">
          <IdField item={x} placeholder="surf-skate" />
          <label>Name<input name="name" required defaultValue={x ? x.name : ''} /></label>
          <label>Price<input name="price" type="number" min="0" step="0.01" data-num required defaultValue={x ? x.price : ''} /></label>
          <label>Per<input name="unit" defaultValue={x ? x.unit : 'each'} /></label>
          <label>Order<input name="sort" type="number" data-num defaultValue={x ? x.sort : 9} /></label>
          <Active item={x} />
        </div>
        <button className="btn btn-black small" type="submit">{x ? 'Save' : 'Add extra'}</button>
      </form>
    </Item>
  );
}
