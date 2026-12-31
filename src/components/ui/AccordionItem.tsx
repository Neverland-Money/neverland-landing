'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useId } from 'react';

import { StarIcon } from '@/components/ui/StarIcon';
import { EventNames, trackEvent } from '@/utils/analytics';

export interface FAQItem {
  question: string;
  answer: string;
}

interface AccordionItemProps {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
}

export default function AccordionItem({
  item: { question, answer },
  isOpen,
  onToggle,
}: AccordionItemProps) {
  const answerId = useId();

  const handleClick = () => {
    onToggle();
    trackEvent(EventNames.BUTTON_CLICK, {
      element_type: 'accordion',
      action: isOpen ? 'collapse' : 'expand',
      item_question: question,
    });
  };

  return (
    <div
      className={`w-full rounded-2xl border backdrop-blur-[10px] transition-colors duration-300 ${
        isOpen
          ? 'border-[#e9c8ff]/70 bg-[#4a1096]/78'
          : 'border-white/20 bg-[#320263]/60'
      }`}
    >
      <h3>
        <button
          type='button'
          onClick={handleClick}
          aria-expanded={isOpen}
          aria-controls={isOpen ? answerId : undefined}
          className='font-cinzel flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-2xl px-6 py-4 text-left text-[19px] leading-tight font-normal text-white transition-colors hover:text-[#e9c8ff]'
        >
          <span className='flex-1'>{question}</span>
          <StarIcon
            className={`-mr-1 size-8 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
          />
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            id={answerId}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className='overflow-hidden'
          >
            <p className='px-6 pb-6 text-lg leading-normal text-pretty text-[#f1eafb]'>
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
