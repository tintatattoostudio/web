'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { FAQSectionQA } from '@/lib/types';

export function FAQAccordion({ items }: { items: FAQSectionQA[] }) {
  const getContent = (item: FAQSectionQA) => {
    if (item.type === "list") {
      return (
        <ul className="list-disc pl-5 space-y-2 marker:text-stencil">
          {item.answer.split(',').map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      );
    }

    if (item.type === "html") {
      return <div dangerouslySetInnerHTML={{ __html: item.answer }} />;
    }

    return <p>{item.answer}</p>;
  };

  return (
    <Accordion className="w-full border-t border-border">
      {items.map((item, index) => (
        <AccordionItem
          key={index}
          value={`item-${index}`}
          className="border-b border-border"
        >
          <AccordionTrigger className="min-h-11 items-center gap-4 py-5 text-left text-[1.05rem] leading-snug hover:text-stencil hover:no-underline **:data-[slot=accordion-trigger-icon]:text-stencil">
            {item.question}
          </AccordionTrigger>
          <AccordionContent
            hiddenUntilFound
            className="max-w-[64ch] pb-6 text-base whitespace-pre-line text-muted-foreground [&_a]:decoration-stencil"
          >
            {getContent(item)}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
