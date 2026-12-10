import { useEffect, useState } from 'react';
import { useDesk } from '../App';

// Loads a page's data; loads again whenever `deps` change or something is saved (refresh()).
export default function useLoad(load, deps = []) {
  const { version, fail } = useDesk();
  const [data, setData] = useState(null);
  useEffect(() => {
    let live = true;
    load().then((d) => { if (live) setData(d); }).catch(fail);
    return () => { live = false; };
  }, [version, ...deps]); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}
