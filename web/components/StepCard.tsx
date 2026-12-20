'use client';

import { AlertTriangle, Check, Info, Lightbulb } from 'lucide-react';
import type { Block, Lesson, Step } from '@/lib/types';
import type { DictKey } from '@/lib/i18n';
import { RichText, RichTextList } from './RichText';
import { SqlCode } from './SqlCode';
import { useLocale } from './LocaleContext';

interface StepCardProps {
  lesson: Lesson;
  step: Step;
  stepIndex: number;
  isDone: boolean;
  onToggleDone: () => void;
}

export function StepCard({ lesson, step, stepIndex, isDone, onToggleDone }: StepCardProps) {
  const { t } = useLocale();
  return (
    <div className="card step-card">
      <div className="step-card__head">
        <span className="step-card__count">
          {t('step.count', { a: stepIndex + 1, b: lesson.steps.length })}
        </span>
        <span className={`kind kind--${step.kind}`}>{t(`kind.${step.kind}` as DictKey)}</span>
      </div>

      <div className="step-card__view">
        <h3 className="step-card__title">{step.title}</h3>
        <div className="step-card__body">
          <RichTextList items={step.body} />
        </div>

        {step.blocks?.map((block, i) => (
          <BlockView key={i} block={block} />
        ))}

        <div className="step-card__foot">
          <button
            type="button"
            className={`btn ${isDone ? 'btn--ghost' : 'btn--primary'}`}
            onClick={onToggleDone}
            style={{ height: 34, fontSize: 13 }}
          >
            {isDone ? (
              <>
                <Check size={15} aria-hidden /> {t('step.completed')}
              </>
            ) : (
              t('step.markComplete')
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'callout': {
      const Icon = block.tone === 'warning' ? AlertTriangle : block.tone === 'tip' ? Lightbulb : Info;
      return (
        <div className={`blk-callout${block.tone === 'tip' ? ' is-tip' : ''}${block.tone === 'warning' ? ' is-warning' : ''}`}>
          <span className="blk-callout__icon">
            <Icon size={15} aria-hidden />
          </span>
          <p>
            <RichText text={block.text ?? ''} />
          </p>
        </div>
      );
    }
    case 'code':
      return <SqlCode code={(block.lines ?? []).join('\n')} />;
    case 'checklist':
      return (
        <ul className="blk-checklist">
          {(block.items ?? []).map((item, i) => (
            <li key={i}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case 'number':
      return (
        <div className="blk-number">
          <b>{block.value}</b>
          <span>{block.text}</span>
        </div>
      );
    case 'compare':
      return (
        <div className="blk-compare">
          <div>
            <b>{block.left?.title}</b>
            <code>{(block.left?.lines ?? []).join('\n')}</code>
          </div>
          <div>
            <b>{block.right?.title}</b>
            <code>{(block.right?.lines ?? []).join('\n')}</code>
          </div>
        </div>
      );
    default:
      return null;
  }
}