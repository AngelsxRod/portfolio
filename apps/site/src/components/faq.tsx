import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@repo/ui/components/accordion";

export function Faq({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <Accordion className="border-y border-line">
      {items.map(({ question, answer }) => (
        <AccordionItem key={question} className="border-line">
          <AccordionTrigger className="items-center py-5 font-body text-lg font-semibold tracking-normal">
            {question}
          </AccordionTrigger>
          <AccordionContent className="max-w-[38em] pb-5 text-[1.0625rem] leading-[1.6] text-soft">
            <p>{answer}</p>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
