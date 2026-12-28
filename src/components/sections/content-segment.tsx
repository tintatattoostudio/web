import { CareSection, InstructionsSection } from '@/lib/types';

type ContentSegmentProps = {
  section: InstructionsSection;
};

export function ContentSegment({ section }: ContentSegmentProps) {
  return (
    <section className="split">
      <div className="ink-rule" data-reveal="rule" />
      <p className="split-title" data-reveal>
        {section.title}
      </p>
      <div className="prose-ink" data-reveal>
        <ul>
          {section.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type CareContentSegmentProps = {
  section: CareSection;
};

export function CareContentSegment({ section }: CareContentSegmentProps) {
  return (
    <section className="split">
      <div className="ink-rule" data-reveal="rule" />
      <p className="split-title" data-reveal>
        {section.title}
      </p>
      <div className="prose-ink" data-reveal>
        {!!section.content && <p>{section.content}</p>}

        {!!section.list && (
          <>
            {!!section.listDescription && <p>{section.listDescription}</p>}
            <ul>
              {section.list.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </>
        )}

        {!!section.note && <p>{section.note}</p>}
      </div>
    </section>
  );
}
