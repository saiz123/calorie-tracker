import clsx from 'clsx';

export function Card({ className, children }) {
  return (
    <div
      className={clsx(
        'rounded-4xl border border-line bg-panel p-4 shadow-panel ',
        className
      )}
    >
      {children}
    </div>
  );
}
