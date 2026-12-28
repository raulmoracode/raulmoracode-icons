/** Plugin plug */
import type { IconProps } from '../../types.js';

export function Plugin({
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
      <path d="M9 3v4" />
      <path d="M15 3v4" />
      <path d="M7 7h10v3a5 5 0 0 1-10 0V7Z" />
      <path d="M12 15v6" />
    </svg>
  );
}
