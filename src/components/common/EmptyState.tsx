import React from 'react';
import { BookOpen } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) => {
  return (
    <div className="border border-line bg-surface/60 px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center border border-line bg-canvas text-ink-secondary">
        <BookOpen className="h-5 w-5 stroke-[1.5]" />
      </div>
      <h3 className="font-serif text-xl text-ink-primary">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-secondary">
        {description}
      </p>
      {actionLabel && (
        <div className="mt-6">
          {actionTo ? (
            <Button to={actionTo} variant="outline" size="sm">
              {actionLabel}
            </Button>
          ) : (
            <Button onClick={onAction} variant="outline" size="sm">
              {actionLabel}
            </Button>
          )}
        </div>
      )}
    </div>
  );
};
