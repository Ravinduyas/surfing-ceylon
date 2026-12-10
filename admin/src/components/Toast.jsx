import { useEffect, useState } from 'react';

// A short message bottom right; red ones (problems) stay longer.
export default function Toast({ toast }) {
  const [shown, setShown] = useState(null);
  useEffect(() => {
    if (!toast) return;
    setShown(toast);
    const t = setTimeout(() => setShown(null), toast.bad ? 6000 : 3000);
    return () => clearTimeout(t);
  }, [toast]);
  return (
    <div key={shown ? shown.at : 'none'} className={'toast' + (shown && shown.bad ? ' bad' : '')} role="status" aria-live="polite" hidden={!shown}>
      {shown ? shown.msg : ''}
    </div>
  );
}
