/**
 * One typical case moving through a stage, in four short steps read left to
 * right (26 Nov 2026). Each step says who it falls to: your customer, handled
 * for you, or you decide. The decision step is the only amber one, so the
 * point lands before a word is read: most of it is handled, one thing is yours.
 *
 * Replaced a three-lane board the founder found confusing. Static on purpose:
 * nothing to wait for, nothing that moves while someone is reading.
 */

import { ArrowRight, Check, MessageCircle, UserRound } from 'lucide-react';
import {
  stageStories,
  storyTags,
  type JourneyStage,
  type StoryWho,
} from '@/lib/agency-content';

const icon: Record<StoryWho, typeof Check> = {
  customer: MessageCircle,
  handled: Check,
  you: UserRound,
};

export function StageBoard({ stage }: { stage: JourneyStage['id'] }) {
  const { caption, steps } = stageStories[stage];
  return (
    <figure className="ss">
      <figcaption className="ss-caption">For example · {caption}</figcaption>
      <ol className="ss-steps">
        {steps.map((step, index) => {
          const Icon = icon[step.who];
          return (
            <li key={step.text} className={`ss-step is-${step.who}`}>
              <span className="ss-tag">
                <Icon size={13} strokeWidth={2.2} aria-hidden="true" />
                {storyTags[step.who]}
              </span>
              <p>{step.text}</p>
              {index < steps.length - 1 && (
                <ArrowRight
                  className="ss-arrow"
                  size={16}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
