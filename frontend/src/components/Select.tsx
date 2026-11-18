import { forwardRef, type SelectHTMLAttributes } from 'react';

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;

const baseClassName =
  'w-full rounded-xl border border-black/15 px-3 py-2 text-sm focus:border-violet-500 focus:outline-none';

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ children, className = '', ...props }, ref) => (
    <select ref={ref} className={`${baseClassName} ${className}`} {...props}>
      {children}
    </select>
  ),
);

Select.displayName = 'Select';

export default Select;
