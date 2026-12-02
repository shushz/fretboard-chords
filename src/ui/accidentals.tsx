/**
 * Accidentals stand out: ♯ ♭ 𝄪 𝄫 in key and chord names are colored and a little larger,
 * so E♭ and E look different at a glance. `acc()` walks text and elements (keeping
 * everything else as it is) and wraps each accidental in <span class="acc">.
 */
import { type ComponentChildren, type VNode, cloneElement, isValidElement } from 'preact';

const ACC = /(𝄪|𝄫|♯|♭)/u;

function wrapText(s: string, key: number): ComponentChildren {
  if (!ACC.test(s)) return s;
  return s.split(ACC).map((part, i) =>
    i % 2 ? (
      <span class="acc" key={`${key}-${i}`}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function acc(node: ComponentChildren, key = 0): ComponentChildren {
  if (typeof node === 'string') return wrapText(node, key);
  if (Array.isArray(node)) return node.map((n, i) => acc(n as ComponentChildren, i));
  if (isValidElement(node)) {
    const v = node as VNode<{ children?: ComponentChildren; class?: string }>;
    // Leave role labels (♭3, ♭7…) and anything that colors its own text alone.
    if (v.props.class === 'acc' || v.props.class === 'badge') return v;
    if (v.props.children === undefined) return v;
    return cloneElement(v, {}, acc(v.props.children));
  }
  return node;
}

/** Text with highlighted accidentals. */
export function Acc(props: { children: ComponentChildren }) {
  return <>{acc(props.children)}</>;
}
