import clsx from 'clsx';

export function Card({ className, children }) {
  return (
    <div
      className={clsx(
        'min-w-0 rounded-3xl border border-line bg-panel p-3 shadow-panel sm:rounded-4xl sm:p-4',
        className
      )}
    >
      {children}
    </div>
  );
}
