'use client';
import Link from 'next/link';
import { ArrowUpRight, Check, MessageCircle, UserRound } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  journey,
  stageStories,
  storyTags,
  type JourneyStage,
  type StoryWho,
} from '@/lib/agency-content';
import { StageScreen, screenTitles } from '@/components/what-you-get';

/**
 * The four stages on What we do, as one journey you scroll along
 * (29 Nov 2026).
 *
 * The page it replaces gave every stage four blocks at the same volume: title
 * and question, a leak box, four bordered cards each with its own label, then
 * a checklist. Sixteen blocks and about twenty small capitals, with nothing
 * telling the eye where to land. The words were right; the founder asked for
 * them to breathe. So each stage now has one loud thing, the leak, said the
 * way an owner would say it, and everything else steps down:
 *
 * - The four cards are one line with four stops. Who each stop falls to is a
 *   colour and an icon, explained once in a key at the top, and only "You
 *   decide" keeps a word label, because that is the point of the line.
 * - What we look after is a quiet list under a hairline, not a checklist.
 * - A rail (beside the stages on a wide screen, across the top on a phone)
 *   shows where you are in the journey and fills as you read.
 *
 * Motion is decoration only, the rule the static board was built on: every
 * word is readable the moment it is on screen. When a stage arrives the line
 * draws, a dot travels it and each stop lights in turn. Under reduced motion
 * everything is drawn lit from the start.
 */

const icon: Record<StoryWho, typeof Check> = {
  customer: MessageCircle,
  handled: Check,
  you: UserRound,
};

/** "A. B. C." becomes "A. B." and "C.", so the last sentence can land. */
function splitLeak(leak: string) {
  const parts = leak.match(/[^.!?]+[.!?]+/g)?.map((s) => s.trim()) ?? [leak];
  if (parts.length < 2) return { lead: '', punch: leak };
  return {
    lead: parts.slice(0, -1).join(' '),
    punch: parts[parts.length - 1],
  };
}

export function JourneyStages() {
  const [active, setActive] = useState<JourneyStage['id']>(journey[0].id);
  const [seen, setSeen] = useState<Set<string>>(() => new Set());
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLElement>(null);

  // Which stage is being read, and which have been reached at least once.
  // A stage counts as reached when its line is on screen, so the drawing
  // starts where the reader is looking rather than at the stage's top edge.
  useEffect(() => {
    const node = root.current;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Without an observer, or for a reader who asked for less motion, every
    // line is drawn lit at once and nothing lights up on the way down.
    const lightAll = still || !node || !('IntersectionObserver' in window);
    if (lightAll) setSeen(new Set(journey.map((s) => s.id)));
    if (!node || !('IntersectionObserver' in window)) return;
    const reading = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting)
            setActive(entry.target.id as JourneyStage['id']);
        }
      },
      // A band across the upper middle of the screen: the stage crossing it
      // is the one being read.
      { rootMargin: '-35% 0px -55% 0px' },
    );
    const reached = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const id = (entry.target as HTMLElement).dataset.stage;
          if (id) setSeen((prev) => new Set(prev).add(id));
          reached.unobserve(entry.target);
        }
      },
      { threshold: 0.6 },
    );
    node.querySelectorAll('.jstage').forEach((s) => reading.observe(s));
    if (!lightAll)
      node.querySelectorAll('.jline').forEach((l) => reached.observe(l));
    return () => {
      reading.disconnect();
      reached.disconnect();
    };
  }, []);

  // How far through the whole journey the reader is, 0 to 1, written as a
  // CSS variable so the rail fills without React re-rendering on scroll.
  useEffect(() => {
    const node = root.current;
    const bar = rail.current;
    if (!node || !bar) return;
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = node.getBoundingClientRect();
        const travel = box.height - window.innerHeight * 0.5;
        const done = Math.min(
          1,
          Math.max(0, (window.innerHeight * 0.4 - box.top) / travel),
        );
        bar.style.setProperty('--jprogress', done.toFixed(3));
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <section
      ref={root}
      id="capabilities"
      className="jstages agency-container"
      aria-label="The four stages of the customer journey"
    >
      <nav ref={rail} className="jrail" aria-label="Stages">
        <span className="jrail-track" aria-hidden="true">
          <span className="jrail-fill" />
        </span>
        <ol>
          {journey.map((stage) => (
            <li key={stage.id}>
              <a
                href={`#${stage.id}`}
                aria-current={active === stage.id ? 'step' : undefined}
                data-seen={seen.has(stage.id) || undefined}
              >
                <span className="jrail-num">{stage.number}</span>
                <span className="jrail-name">{stage.name}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="jstages-list">
        <p className="jkey" aria-hidden="true">
          {(['customer', 'handled', 'you'] as StoryWho[]).map((who) => {
            const Icon = icon[who];
            return (
              <span key={who} className={`jkey-item is-${who}`}>
                <span className="jdot">
                  <Icon size={12} strokeWidth={2.4} />
                </span>
                {storyTags[who]}
              </span>
            );
          })}
        </p>

        {journey.map((stage) => {
          const { lead, punch } = splitLeak(stage.leak);
          const story = stageStories[stage.id];
          return (
            <article
              key={stage.id}
              id={stage.id}
              className="jstage"
              data-active={active === stage.id || undefined}
            >
              <header className="jstage-head">
                <span className="jstage-num" aria-hidden="true">
                  {stage.number}
                </span>
                <h2>{stage.name}</h2>
                <p>{stage.question}</p>
              </header>

              {/* The leak is the headline: it is the sentence an owner
                  recognises. Its last sentence is set apart so it lands. */}
              <p className="jstage-leak">
                {lead && <span>{lead} </span>}
                <em>{punch}</em>
              </p>

              <figure
                className="jline"
                data-stage={stage.id}
                data-seen={seen.has(stage.id) || undefined}
              >
                <figcaption>For example · {story.caption}</figcaption>
                <div className="jline-body">
                  <span className="jline-track" aria-hidden="true">
                    <span className="jline-fill" />
                    <span className="jline-spark" />
                  </span>
                  <ol>
                    {story.steps.map((step, index) => {
                      const Icon = icon[step.who];
                      return (
                        <li
                          key={step.text}
                          className={`jstop is-${step.who}`}
                          style={{ '--i': index } as CSSProperties}
                        >
                          <span className="jdot" aria-hidden="true">
                            <Icon size={14} strokeWidth={2.4} />
                          </span>
                          <span className="sr-only">
                            {storyTags[step.who]}:{' '}
                          </span>
                          {step.who === 'you' && (
                            <span className="jstop-you" aria-hidden="true">
                              You decide
                            </span>
                          )}
                          <span className="jstop-text">{step.text}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </figure>

              {/* The screen this stage gives you. It sits beside the
                  headline on a wide screen and after the line on a phone
                  (grid areas in journey-stages.css). It used to be a tabbed
                  block on See it work, which told the stages a second time. */}
              <figure className="jscreen" aria-label={screenTitles[stage.id]}>
                <figcaption>
                  <span>What you get</span>
                  {screenTitles[stage.id]}
                </figcaption>
                <div aria-hidden="true">
                  <StageScreen stage={stage.id} />
                </div>
              </figure>

              <div className="jstage-foot">
                <div>
                  <h3>What we look after</h3>
                  <ul>
                    {stage.covers.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="jstage-links">
                  <Link
                    className="agency-text-link jstage-start"
                    href={`/agent-mapper?service=${stage.serviceId}`}
                  >
                    Start with this one <ArrowUpRight size={17} />
                  </Link>
                  {/* The homepage follows one enquiry from first message to
                      paid order, so this stage points there rather than
                      telling it again. */}
                  {stage.id === 'reach' && (
                    <Link className="agency-text-link" href="/#one-enquiry">
                      Follow one enquiry, start to finish{' '}
                      <ArrowUpRight size={16} />
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
