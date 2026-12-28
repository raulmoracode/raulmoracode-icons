/** Light bulb */
import type { IconProps } from '../../types.js';

export function Light({
  size = 24,
  color = 'currentColor',
  className,
  style,
  ...props
}: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className || 'size-4'}
      style={style}
      aria-hidden="true"
      {...props}
    >
      <path d="M9 18c0-1.7-.8-2.7-1.8-3.7a6.5 6.5 0 1 1 9.6 0C15.8 15.3 15 16.3 15 18" />
      <path d="M10 13.5a2 2 0 0 1 4 0" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </svg>
  );
}
