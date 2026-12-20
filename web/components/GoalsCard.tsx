'use client';

import { Check, Target } from 'lucide-react';
import type { Goal } from '@/lib/types';
import { useLocale } from './LocaleContext';

/** "You'll learn" card — goals tick off as the learner reaches their step. */
export function GoalsCard({ goals, currentStep }: { goals: Goal[]; currentStep: number }) {
  const { t } = useLocale();
  const done = goals.filter((g) => g.step <= currentStep + 1).length;
  return (
    <div className="card goals-card">
      <div className="goals-card__head">
        <Target size={15} aria-hidden style={{ color: 'var(--accent-icon)' }} />
        {t('goals.title')}
        <span className="count">
          {done}/{goals.length}
        </span>
      </div>
      <ul className="goals">
        {goals.map((g, i) => {
          const isDone = g.step <= currentStep + 1;
          return (
            <li key={i} className={`goal${isDone ? ' is-done' : ''}`}>
              <span className="goal__mark" aria-hidden>
                <Check size={10} strokeWidth={3.5} />
              </span>
              <span>{g.text}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}