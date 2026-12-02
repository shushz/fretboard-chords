import { describe, expect, it } from 'vitest';
import type { VNode } from 'preact';
import { acc } from './accidentals';

/** Flatten to text, marking highlighted accidentals as [♭]. */
function text(node: unknown): string {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(text).join('');
  const v = node as VNode<{ class?: string; children?: unknown }>;
  if (v && typeof v === 'object' && 'props' in v) {
    const inner = text(v.props.children);
    return v.props.class === 'acc' ? `[${inner}]` : inner;
  }
  return '';
}

describe('highlighted accidentals', () => {
  it('wraps ♯ ♭ 𝄪 𝄫 and leaves the rest', () => {
    expect(text(acc('E♭ · I → IV'))).toBe('E[♭] · I → IV');
    expect(acc('E · I')).toBe('E · I');
    expect(text(acc('D♯m: F𝄪, G𝄫'))).toBe('D[♯]m: F[𝄪], G[𝄫]');
  });
  it('goes into elements', () => {
    expect(
      text(
        acc(
          <>
            vi in E♭ = <b>Cm</b> (C–E♭–G)
          </>,
        ),
      ),
    ).toBe('vi in E[♭] = Cm (C–E[♭]–G)');
  });
});
