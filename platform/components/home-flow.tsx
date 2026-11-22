'use client';

import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

/**
 * Interactive 4-step walkthrough across three real business workflows:
 * Online Shop, Hotel & Stays, and EduConsult & Schools.
 *
 * Visitors pick the workflow closest to their business, then step through it
 * with numbered tabs and explicit Back / Next buttons to see the WhatsApp
 * conversation and Admin record update side by side.
 */

type Actor = 'agent' | 'you';

interface FlowStep {
  number: string;
  time: string;
  actor: Actor;
  shortTitle: string;
  summary: string;
  statusTitle: string;
}

interface FlowMessage {
  step: number;
  from: 'customer' | 'agent';
  text: string;
}

interface FlowField {
  step: number;
  label: string;
  value: string;
}

interface WorkflowPreset {
  id: string;
  label: string;
  channelMeta: string;
  senderName: string;
  adminTitle: string;
  recordRef: string;
  steps: FlowStep[];
  messages: FlowMessage[];
  fields: FlowField[];
}

const workflows: WorkflowPreset[] = [
  {
    id: 'shop',
    label: 'Online shop',
    channelMeta: 'Sample shop number',
    senderName: 'Tunde (Customer)',
    adminTitle: 'YOUR SHOP ADMIN',
    recordRef: 'Order #1042',
    steps: [
      {
        number: '01',
        time: '9:04 PM',
        actor: 'agent',
        shortTitle: 'Message & price',
        summary:
          'A customer messages after hours. Your desk replies from your price list and delivery rates right away.',
        statusTitle: 'Desk answered price & delivery',
      },
      {
        number: '02',
        time: '9:06 PM',
        actor: 'agent',
        shortTitle: 'Details & link',
        summary:
          'Your desk collects name, address and phone number, writes the order to your admin and sends a Paystack link.',
        statusTitle: 'Details saved · Payment link sent',
      },
      {
        number: '03',
        time: '9:08 PM',
        actor: 'agent',
        shortTitle: 'Paid & confirmed',
        summary:
          'Paystack confirms the bank transfer or card payment automatically and marks the order paid. Nobody checks screenshots.',
        statusTitle: 'Paid via Paystack · Ready for morning',
      },
      {
        number: '04',
        time: '7:30 AM',
        actor: 'you',
        shortTitle: 'You pack & send',
        summary:
          'You wake up to a complete, paid order in your admin. Your only job is to pack it and hand it to the rider.',
        statusTitle: 'Packed & dispatched by you at 7:30 AM',
      },
    ],
    messages: [
      {
        step: 0,
        from: 'customer',
        text: 'Good evening. Do you still have the 5 litre shea butter? How much is it?',
      },
      {
        step: 0,
        from: 'agent',
        text: 'Good evening. Yes, the 5 litre tub is in stock at ₦48,000. Delivery within Lekki is ₦3,500.',
      },
      {
        step: 1,
        from: 'customer',
        text: 'Please hold one. Tunde Adeyemi, 14 Admiralty Way, Lekki Phase 1, 0803 555 0198. Tomorrow is fine.',
      },
      {
        step: 1,
        from: 'agent',
        text: 'Noted, Tunde. One 5 litre tub to Admiralty Way, ₦51,500 with delivery. Here is your payment link. Transfer or card both work.',
      },
      {
        step: 2,
        from: 'customer',
        text: 'Paid.',
      },
      {
        step: 2,
        from: 'agent',
        text: 'Payment confirmed, thank you Tunde. Your order is booked for delivery tomorrow morning.',
      },
      {
        step: 3,
        from: 'agent',
        text: 'Good morning Tunde. Your shea butter is on its way. The rider will call 0803 555 0198 on arrival.',
      },
    ],
    fields: [
      { step: 0, label: 'Item', value: 'Shea butter, 5 litre tub' },
      { step: 0, label: 'Price', value: '₦48,000' },
      { step: 1, label: 'Customer', value: 'Tunde Adeyemi · 0803 555 0198' },
      {
        step: 1,
        label: 'Deliver to',
        value: '14 Admiralty Way, Lekki Phase 1',
      },
      { step: 1, label: 'Total', value: '₦51,500 (incl. ₦3,500 delivery)' },
      { step: 2, label: 'Payment', value: 'Paid · Confirmed by Paystack' },
      {
        step: 3,
        label: 'Dispatch',
        value: 'Packed & handed to rider (7:30 AM)',
      },
    ],
  },
  {
    id: 'hotel',
    label: 'Hotel & stays',
    channelMeta: 'Sample hotel front desk',
    senderName: 'Chidinma (Guest)',
    adminTitle: 'YOUR FRONT DESK ADMIN',
    recordRef: 'Booking #208',
    steps: [
      {
        number: '01',
        time: '10:12 PM',
        actor: 'agent',
        shortTitle: 'Room enquiry',
        summary:
          'A guest asks about weekend rooms late at night. Your desk answers immediately with your approved room rates and breakfast terms.',
        statusTitle: 'Desk shared live rates & availability',
      },
      {
        number: '02',
        time: '10:15 PM',
        actor: 'agent',
        shortTitle: 'Dates & deposit',
        summary:
          'Your desk captures guest name, check-in dates, airport pickup and sends a Paystack deposit link to hold the room.',
        statusTitle: 'Booking drafted · Deposit link sent',
      },
      {
        number: '03',
        time: '10:18 PM',
        actor: 'agent',
        shortTitle: 'Deposit confirmed',
        summary:
          'Paystack verifies the deposit automatically and logs the confirmed reservation onto the front-desk schedule.',
        statusTitle: 'Deposit verified · Room held',
      },
      {
        number: '04',
        time: '8:00 AM',
        actor: 'you',
        shortTitle: 'Reception welcomes',
        summary:
          'Your morning shift opens the admin and sees the confirmed room, pickup time and guest number already waiting.',
        statusTitle: 'Room assigned & driver scheduled by staff',
      },
    ],
    messages: [
      {
        step: 0,
        from: 'customer',
        text: 'Hello, do you have an Executive Double room free Friday to Sunday for 2 guests?',
      },
      {
        step: 0,
        from: 'agent',
        text: 'Good evening. Yes, Executive Double rooms are ₦85,000 per night with breakfast (₦170,000 for 2 nights). Airport pickup is ₦25,000 if needed.',
      },
      {
        step: 1,
        from: 'customer',
        text: 'Great, please add airport pickup. Chidinma Okafor, 0809 555 0142. Landing Friday 4 PM.',
      },
      {
        step: 1,
        from: 'agent',
        text: 'Noted, Chidinma. 2 nights plus Friday 4 PM pickup comes to ₦195,000. Here is your Paystack link for the ₦85,000 booking deposit.',
      },
      {
        step: 2,
        from: 'customer',
        text: 'Deposit sent.',
      },
      {
        step: 2,
        from: 'agent',
        text: 'Deposit confirmed, thank you Chidinma. Your Executive Double and Friday 4 PM pickup are reserved.',
      },
      {
        step: 3,
        from: 'agent',
        text: 'Good morning Chidinma. Reception has assigned your room and your driver will meet you at arrivals at 4 PM.',
      },
    ],
    fields: [
      { step: 0, label: 'Room', value: 'Executive Double (2 guests)' },
      { step: 0, label: 'Rate', value: '₦85,000 / night (incl. breakfast)' },
      { step: 1, label: 'Guest', value: 'Chidinma Okafor · 0809 555 0142' },
      { step: 1, label: 'Stay dates', value: 'Fri – Sun (2 nights)' },
      {
        step: 1,
        label: 'Extras',
        value: 'Airport pickup · Fri 4:00 PM (₦25,000)',
      },
      {
        step: 2,
        label: 'Deposit',
        value: '₦85,000 paid · Confirmed by Paystack',
      },
      {
        step: 3,
        label: 'Front desk',
        value: 'Room & driver assigned by morning shift',
      },
    ],
  },
  {
    id: 'education',
    label: 'EduConsult & schools',
    channelMeta: 'Sample admissions desk',
    senderName: 'Ibrahim (Applicant)',
    adminTitle: 'YOUR ADMISSIONS ADMIN',
    recordRef: 'Applicant #419',
    steps: [
      {
        number: '01',
        time: '8:40 PM',
        actor: 'agent',
        shortTitle: 'Admissions query',
        summary:
          'A prospective student asks about UK September masters admissions. Your desk answers accurately from your approved guide.',
        statusTitle: 'Desk answered from approved guide',
      },
      {
        number: '02',
        time: '8:44 PM',
        actor: 'agent',
        shortTitle: 'Profile & docs',
        summary:
          'Your desk collects their course, degree class, budget and contact details into one structured applicant record.',
        statusTitle: 'Student brief logged in admin',
      },
      {
        number: '03',
        time: '8:47 PM',
        actor: 'agent',
        shortTitle: 'Slot booked',
        summary:
          'The applicant pays the consultation fee (or picks a free slot) and receives confirmation with a document checklist.',
        statusTitle: 'Consultation confirmed · Checklist sent',
      },
      {
        number: '04',
        time: '10:00 AM',
        actor: 'you',
        shortTitle: 'Advisor leads call',
        summary:
          'Your counsellor opens the call with the student’s full profile, budget and target universities already prepared.',
        statusTitle: 'Advisor reviewing options with applicant',
      },
    ],
    messages: [
      {
        step: 0,
        from: 'customer',
        text: 'Hi, what do I need to apply for a UK MSc in Data Analytics for September intake?',
      },
      {
        step: 0,
        from: 'agent',
        text: 'Hello! September intake requires your degree transcript, CV, WAEC/English proof and passport page. Tuition typically starts around £14,000.',
      },
      {
        step: 1,
        from: 'customer',
        text: 'I am Ibrahim Musa, 0812 555 0174. 2:1 in Computer Science, budget £15,000–£18,000.',
      },
      {
        step: 1,
        from: 'agent',
        text: 'Thanks, Ibrahim. I have logged your profile for MSc Data Analytics. Would you like to book a 30-minute counsellor review tomorrow at 10 AM (₦15,000 fee)?',
      },
      {
        step: 2,
        from: 'customer',
        text: 'Yes, 10 AM works. Just paid.',
      },
      {
        step: 2,
        from: 'agent',
        text: 'Confirmed, Ibrahim. Your 10 AM review is booked and we have sent your document checklist.',
      },
      {
        step: 3,
        from: 'agent',
        text: 'Good morning Ibrahim. Your advisor has your profile ready and will call you at 10 AM with 4 matching UK universities.',
      },
    ],
    fields: [
      { step: 0, label: 'Programme', value: 'UK MSc Data Analytics' },
      { step: 0, label: 'Intake', value: 'September intake' },
      { step: 1, label: 'Applicant', value: 'Ibrahim Musa · 0812 555 0174' },
      { step: 1, label: 'Background', value: 'BSc Computer Science (2:1)' },
      { step: 1, label: 'Budget', value: '£15,000 – £18,000' },
      {
        step: 2,
        label: 'Review slot',
        value: 'Tomorrow 10:00 AM · ₦15,000 paid',
      },
      {
        step: 3,
        label: 'Advisor',
        value: 'Brief ready · 4 universities shortlisted',
      },
    ],
  },
];

export function HomeFlow() {
  const [workflowIndex, setWorkflowIndex] = useState(0);
  const [active, setActive] = useState(0);

  const workflow = workflows[workflowIndex];
  const current = workflow.steps[active];
  const shownMessages = workflow.messages.filter((m) => m.step <= active);
  const isPaid = active >= 2;
  const isOwnerStep = current.actor === 'you';

  const switchWorkflow = (index: number) => {
    setWorkflowIndex(index);
    setActive(0);
  };

  return (
    <div className="flow2-shell">
      {/* Workflow selector so any visitor can see their own industry */}
      <div className="flow2-switcher">
        <span className="flow2-switcher-label">Choose a business example:</span>
        <div
          className="flow2-switcher-tabs"
          role="tablist"
          aria-label="Choose a business workflow"
        >
          {workflows.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === workflowIndex}
              className={index === workflowIndex ? 'is-active' : ''}
              onClick={() => switchWorkflow(index)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Unmistakable top step bar + Back/Next controls */}
      <div className="flow2-top">
        <div
          className="flow2-steps"
          role="tablist"
          aria-label="Workflow walkthrough steps"
        >
          {workflow.steps.map((step, index) => {
            const isCurrent = index === active;
            const isDone = index < active;
            return (
              <button
                key={`${workflow.id}-${step.number}`}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                className={`flow2-step-btn ${isCurrent ? 'is-current' : ''} ${
                  isDone ? 'is-done' : ''
                }`}
                onClick={() => setActive(index)}
              >
                <span className="flow2-step-num">
                  {isDone ? <Check size={12} strokeWidth={2.5} /> : step.number}
                </span>
                <span className="flow2-step-text">
                  <strong>{step.shortTitle}</strong>
                  <small>
                    {step.time} ·{' '}
                    {step.actor === 'you' ? 'Your step' : 'Your desk'}
                  </small>
                </span>
              </button>
            );
          })}
        </div>

        <div className="flow2-explain">
          <div className="flow2-explain-copy">
            <span
              className={`flow2-actor-badge ${
                isOwnerStep ? 'is-you' : 'is-agent'
              }`}
            >
              {isOwnerStep ? 'YOUR ONLY STEP' : 'HANDLED BY YOUR DESK'}
            </span>
            <p>{current.summary}</p>
          </div>

          <div className="flow2-nav-buttons">
            <button
              type="button"
              className="flow2-nav-btn"
              onClick={() => setActive((v) => Math.max(0, v - 1))}
              disabled={active === 0}
              aria-label="Previous step"
            >
              <ArrowLeft size={15} strokeWidth={1.75} />
              Back
            </button>
            <button
              type="button"
              className="flow2-nav-btn is-primary"
              onClick={() =>
                setActive((v) => (v < workflow.steps.length - 1 ? v + 1 : 0))
              }
            >
              {active < workflow.steps.length - 1 ? (
                <>
                  Next step <ArrowRight size={15} strokeWidth={1.75} />
                </>
              ) : (
                'Start over'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Synced WhatsApp + Admin Record panes */}
      <div className="flow2-panes">
        <div className="flow2-pane flow2-chat">
          <div className="flow2-pane-head">
            <span className="flow2-pane-title">
              <span className="flow2-dot" aria-hidden="true" />
              WHATSAPP CONVERSATION
            </span>
            <span className="flow2-pane-meta">{workflow.channelMeta}</span>
          </div>

          <div className="flow2-thread" aria-live="polite">
            {shownMessages.map((msg, index) => (
              <div
                key={`${workflow.id}-${msg.step}-${index}`}
                className={`flow2-bubble is-${msg.from} ${
                  msg.step === active ? 'is-new' : ''
                }`}
              >
                <span className="flow2-bubble-who">
                  {msg.from === 'customer' ? workflow.senderName : 'Your Desk'}
                </span>
                <p>{msg.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flow2-pane flow2-record">
          <div className="flow2-pane-head">
            <span className="flow2-pane-title">
              <span className="flow2-dot" aria-hidden="true" />
              {workflow.adminTitle}
            </span>
            <span className="flow2-pane-meta">{workflow.recordRef}</span>
          </div>

          <dl className="flow2-fields">
            {workflow.fields.map((field) => {
              const filled = field.step <= active;
              const isNew = field.step === active;
              return (
                <div
                  key={`${workflow.id}-${field.label}`}
                  className={`flow2-field ${filled ? 'is-filled' : ''} ${
                    isNew ? 'is-new' : ''
                  }`}
                >
                  <dt>{field.label}</dt>
                  <dd>
                    {filled ? (
                      <span>{field.value}</span>
                    ) : (
                      <span className="flow2-pending">Waiting…</span>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>

          <div
            className={`flow2-status ${
              isOwnerStep ? 'is-owner' : isPaid ? 'is-paid' : ''
            }`}
          >
            <strong>{current.statusTitle}</strong>
            <small>
              {isOwnerStep
                ? 'This is the only moment your team needed to step in.'
                : 'No manual work needed from your team at this step.'}
            </small>
          </div>
        </div>
      </div>
    </div>
  );
}
