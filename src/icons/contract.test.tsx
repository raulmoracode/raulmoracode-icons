import { render } from '@testing-library/react';
import type { ComponentType } from 'react';
import { describe, expect, it } from 'vitest';
import type { IconProps } from '../types';
import * as icons from '../index';

const FILLED_ICONS = new Set([
  'Apple',
  'Github',
  'OpenCode',
  'Linux',
  'Windows',
  'Link',
  'Mail',
  'Repo',
  'Star',
  'Website',
  'Language',
]);

const ICONS = Object.entries(icons) as [string, ComponentType<IconProps>][];

describe('Icon contract', () => {
  it('includes every expected icon', () => {
    expect(ICONS.map(([name]) => name).sort()).toEqual(
      Object.keys(icons).sort()
    );
    expect(ICONS).toHaveLength(21);
  });

  it.each(ICONS)('%s exposes the default attributes', (name, Icon) => {
    const { container } = render(<Icon />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('width', '24');
    expect(svg).toHaveAttribute('height', '24');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass(name === 'Apple' ? 'size-4 shrink-0' : 'size-4');
    if (FILLED_ICONS.has(name)) {
      expect(svg).toHaveAttribute('fill', 'currentColor');
    } else {
      expect(svg).toHaveAttribute('fill', 'none');
      expect(svg).toHaveAttribute('stroke', 'currentColor');
    }
  });

  it.each(ICONS)(
    '%s allows overriding aria-hidden and forwards SVG props',
    (_name, Icon) => {
      const { container } = render(
        <Icon
          aria-hidden={false}
          role="img"
          aria-label="Example icon"
          data-custom="yes"
        />
      );
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
      expect(svg).toHaveAttribute('aria-hidden', 'false');
      expect(svg).toHaveAttribute('role', 'img');
      expect(svg).toHaveAttribute('aria-label', 'Example icon');
      expect(svg).toHaveAttribute('data-custom', 'yes');
    }
  );
});
