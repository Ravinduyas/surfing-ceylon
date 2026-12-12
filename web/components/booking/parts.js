'use client';
// Small building blocks shared by the booking steps.

export function Head({ title, script }) {
  return (
    <div className="step-head">
      <p className="script">{script}</p>
      <h2 className="display rough">{title}</h2>
    </div>
  );
}

// a pickable card: the chosen one turns ink, like the featured package
export function Choice({ name, value, checked, disabled, onPick, children }) {
  return (
    <label className={'spec choice' + (checked ? ' chosen' : '') + (disabled ? ' off' : '')}>
      <input type="radio" name={name} value={value} checked={checked} disabled={disabled} onChange={() => onPick(value)} />
      {children}
    </label>
  );
}

// − 3 + stepper
export function Qty({ value, min, max, label, onChange }) {
  const set = (v) => onChange(Math.max(min, Math.min(max, v)));
  return (
    <span className={'qty' + (value > 0 ? ' some' : '')}>
      <button type="button" disabled={value <= min} aria-label={'Fewer' + (label ? ': ' + label : '')} onClick={() => set(value - 1)}>−</button>
      <output aria-live="polite">{value}</output>
      <button type="button" disabled={value >= max} aria-label={'More' + (label ? ': ' + label : '')} onClick={() => set(value + 1)}>+</button>
    </span>
  );
}
