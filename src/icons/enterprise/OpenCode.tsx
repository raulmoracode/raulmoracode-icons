/** OpenCode logo */
import type { IconProps } from '../../types.js';

export function OpenCode({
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
      viewBox="0 0 240 300"
      fill={color}
      className={className || 'size-4'}
      style={style}
      aria-hidden="true"
      {...props}
    >
      <path d="M180 240H60V120H180V240Z" />
      <path
        d="M180 60H60V240H180V60ZM240 300H0V0H240V300Z"
        fillOpacity={0.25}
      />
    </svg>
  );
}
