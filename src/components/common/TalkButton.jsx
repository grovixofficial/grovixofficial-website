import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { TALK_LABEL } from '../../config/site';

/**
 * The contact call to action: the same words and arrow wherever it appears.
 * `className` gives it its shape for the spot it sits in. `plain` leaves out
 * the hover roll, for the phone bar and the inline text link.
 */
const TalkButton = ({ onClick, className, arrow = 'h-4 w-4', plain = false }) => (
  <button type="button" onClick={onClick} className={className}>
    {plain ? (
      TALK_LABEL
    ) : (
      <span className="btn-roll">
        <span>{TALK_LABEL}</span>
      </span>
    )}
    <ArrowUpRight className={plain ? arrow : `btn-arrow ${arrow}`} strokeWidth={2} aria-hidden="true" />
  </button>
);

export default TalkButton;
