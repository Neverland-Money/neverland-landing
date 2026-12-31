'use client';

import Image from 'next/image';
import { useState } from 'react';

import AccordionItem from '@/components/ui/AccordionItem';
import FadeInWhenVisible from '@/components/ui/FadeInWhenVisible';
import { SectionHeading, StarLetter } from '@/components/ui/SectionHeading';
import { EventNames, trackEvent } from '@/utils/analytics';
import { DOCS_URL } from '@/utils/links';

import { FAQ_TOPICS } from './faqTopics';

export default function FAQSection() {
  const [topic, setTopic] = useState(FAQ_TOPICS[0]);
  const [openQuestion, setOpenQuestion] = useState<string | null>(
    FAQ_TOPICS[0].items[0].question,
  );

  const selectTopic = (next: (typeof FAQ_TOPICS)[number]) => {
    setTopic(next);
    setOpenQuestion(next.items[0].question);
    trackEvent(EventNames.BUTTON_CLICK, {
      button_name: 'faq_topic',
      button_text: next.name,
      button_location: 'faq_section',
    });
  };

  return (
    <section className='relative overflow-hidden'>
      <Image
        src='/assets/images/faq/background.webp'
        alt=''
        fill
        sizes='(max-width: 767px) 250vw, 100vw'
        className='object-cover'
      />
      <div className='absolute inset-0 bg-[linear-gradient(#040211,rgba(4,2,17,0)_24%,rgba(4,2,17,0)_76%,#040211)]' />

      <div className='relative mx-auto grid max-w-7xl gap-x-16 gap-y-7.5 px-5 py-14 md:py-37.5 lg:grid-cols-2'>
        <FadeInWhenVisible y={20}>
          <SectionHeading aria-label='Frequently asked questions'>
            <span aria-hidden='true'>
              Frequently Asked{' '}
              <span className='whitespace-nowrap'>
                <StarLetter left={0.418} top={0.483}>
                  Q
                </StarLetter>
                uestions
              </span>
            </span>
          </SectionHeading>
          <Image
            src='/assets/images/faq/nadette.webp'
            alt='Nadette, Neverland’s in-app assistant'
            width={760}
            height={895}
            sizes='370px'
            className='motion-safe:animate-float mx-auto mt-6 h-auto w-3/5 max-w-92.5 drop-shadow-[0_0_50px_rgba(190,120,255,0.55)] md:mt-8.5 md:w-[84%]'
          />
        </FadeInWhenVisible>

        {/* Tall enough for the longest topic, so the page below stays put */}
        <FadeInWhenVisible
          y={20}
          amount={0.05}
          className='min-w-0 lg:min-h-160'
        >
          <div
            role='group'
            aria-label='Question topics'
            className='mb-4.5 flex flex-wrap gap-2.5'
          >
            {FAQ_TOPICS.map((item) => (
              <button
                key={item.name}
                type='button'
                aria-pressed={item === topic}
                // Only the chosen topic holds snow, and sheds it for the next one
                data-snow-ledge={item === topic || undefined}
                onClick={() => selectTopic(item)}
                className={`h-11 cursor-pointer rounded-full border px-5 text-base font-bold whitespace-nowrap transition-colors ${
                  item === topic
                    ? 'border-transparent bg-linear-to-b from-[#c757d8] to-[#9a00b2] bg-origin-border hover:from-[#cf6edd] hover:to-[#b500d1]'
                    : 'border-white/10 hover:bg-white/4 active:border-white/30'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
          <div className='flex flex-col gap-2.5'>
            {topic.items.map((item) => (
              <AccordionItem
                key={item.question}
                item={item}
                isOpen={item.question === openQuestion}
                onToggle={() =>
                  setOpenQuestion(
                    item.question === openQuestion ? null : item.question,
                  )
                }
              />
            ))}
          </div>
          <p className='mt-4.5 text-center'>
            <a
              href={`${DOCS_URL}faq`}
              target='_blank'
              rel='noopener noreferrer'
              className='inline-block py-3 text-lg leading-[1.4] font-semibold underline underline-offset-6 transition-colors hover:text-purple-300'
            >
              All questions in the docs
            </a>
          </p>
        </FadeInWhenVisible>
      </div>
    </section>
  );
}
