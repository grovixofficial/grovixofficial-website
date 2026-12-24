import React, { useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

// [words](/address) inside a text becomes a link.
const withLinks = (text) =>
  text.split(/(\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return link ? (
      <a key={i} href={link[2]} className="guide-link">
        {link[1]}
      </a>
    ) : (
      part
    );
  });

const CopyBox = ({ label, text }) => {
  const [state, setState] = useState('Copy');
  const textRef = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('Copied');
    } catch {
      // No clipboard access: select the words, so one more tap copies them.
      window.getSelection().selectAllChildren(textRef.current);
      setState('Selected');
    }
    setTimeout(() => setState('Copy'), 2000);
  };

  return (
    <figure className="guide-copy">
      <figcaption>
        <span>{label}</span>
        <button type="button" onClick={copy} aria-label={`Copy message: ${label}`}>
          {state === 'Copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          <span aria-live="polite">{state}</span>
        </button>
      </figcaption>
      <p ref={textRef}>{text}</p>
    </figure>
  );
};

// On a phone each row becomes a card, with the column's name beside each value.
const Table = ({ head, rows }) => (
  <table className="guide-table">
    <thead>
      <tr>
        {head.map((name, i) => (
          <th key={i} scope="col">
            {name || <span className="sr-only">Compare</span>}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {rows.map((row) => (
        <tr key={row[0]}>
          {row.map((cell, i) =>
            i === 0 ? (
              <th key={i} scope="row">
                {cell}
              </th>
            ) : (
              <td key={i} data-label={head[i]}>
                {cell}
              </td>
            )
          )}
        </tr>
      ))}
    </tbody>
  </table>
);

const Block = ({ block }) => {
  if (typeof block === 'string') return <p>{withLinks(block)}</p>;
  if (block.list)
    return (
      <ul className="guide-list">
        {block.list.map((item) => (
          <li key={item}>{withLinks(item)}</li>
        ))}
      </ul>
    );
  if (block.steps)
    return (
      <ol className="guide-steps">
        {block.steps.map((item) => (
          <li key={item}>{withLinks(item)}</li>
        ))}
      </ol>
    );
  if (block.checks)
    return (
      <ul className="guide-checks">
        {block.checks.map((item) => (
          <li key={item}>
            <label>
              <input type="checkbox" />
              <span>{item}</span>
            </label>
          </li>
        ))}
      </ul>
    );
  if (block.copy) return <CopyBox label={block.label} text={block.copy} />;
  return <Table {...block.table} />;
};

/** The body of one section of a guide (block types are in guideBodies.js). */
const GuideBlocks = ({ blocks }) => blocks.map((block, i) => <Block key={i} block={block} />);

export default GuideBlocks;
