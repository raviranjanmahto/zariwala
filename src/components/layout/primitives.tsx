import React from 'react';

type SpacingScale = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const GAP_CLASS_MAP: Record<SpacingScale, string> = {
  none: 'gap-0',
  xs: 'gap-2',
  sm: 'gap-3',
  md: 'gap-4',
  lg: 'gap-6',
  xl: 'gap-8',
};

const CARD_PADDING_MAP: Record<'none' | 'sm' | 'md' | 'lg', string> = {
  none: 'p-0',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-6 md:p-8',
};

const SECTION_PADDING_MAP: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'py-8 md:py-10',
  md: 'py-10 md:py-14',
  lg: 'py-12 md:py-16',
};

const SECTION_SURFACE_MAP: Record<'background' | 'surface' | 'surface-alt', string> = {
  background: 'bg-background',
  surface: 'bg-surface',
  'surface-alt': 'bg-surface-alt',
};

export interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: 'default' | 'narrow' | 'wide';
}

export function Container({
  size = 'default',
  className = '',
  children,
  ...props
}: ContainerProps) {
  const maxWidthClass =
    size === 'narrow'
      ? 'max-w-4xl'
      : size === 'wide'
        ? 'max-w-screen-2xl'
        : 'max-w-7xl';

  return (
    <div
      className={`mx-auto w-full px-4 sm:px-6 lg:px-8 ${maxWidthClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  spacing?: 'sm' | 'md' | 'lg';
  surface?: 'background' | 'surface' | 'surface-alt';
  borderTop?: boolean;
  borderBottom?: boolean;
}

export function Section({
  spacing = 'md',
  surface = 'background',
  borderTop = false,
  borderBottom = false,
  className = '',
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={`${SECTION_PADDING_MAP[spacing]} ${SECTION_SURFACE_MAP[surface]} ${
        borderTop ? 'border-t border-border' : ''
      } ${borderBottom ? 'border-b border-border' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </section>
  );
}

export interface StackProps extends React.HTMLAttributes<HTMLDivElement> {
  direction?: 'vertical' | 'horizontal';
  gap?: SpacingScale;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: 'start' | 'center' | 'end' | 'between';
  wrap?: boolean;
}

export function Stack({
  direction = 'vertical',
  gap = 'md',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  className = '',
  children,
  ...props
}: StackProps) {
  const dirClass = direction === 'horizontal' ? 'flex-row' : 'flex-col';
  const alignClass = {
    start: 'items-start',
    center: 'items-center',
    end: 'items-end',
    stretch: 'items-stretch',
    baseline: 'items-baseline',
  }[align];
  const justifyClass = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
  }[justify];

  return (
    <div
      className={`flex ${dirClass} ${GAP_CLASS_MAP[gap]} ${alignClass} ${justifyClass} ${
        wrap ? 'flex-wrap' : ''
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface GridProps extends React.HTMLAttributes<HTMLDivElement> {
  cols?: 1 | 2 | 3 | 4;
  gap?: 'sm' | 'md' | 'lg' | 'xl';
}

export function Grid({
  cols = 3,
  gap = 'lg',
  className = '',
  children,
  ...props
}: GridProps) {
  const colsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  }[cols];

  return (
    <div
      className={`grid ${colsClass} ${GAP_CLASS_MAP[gap]} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  muted?: boolean;
}

export function Card({
  padding = 'md',
  interactive = false,
  muted = false,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`theme-card overflow-hidden ${CARD_PADDING_MAP[padding]} ${
        muted ? 'bg-surface-alt' : 'bg-surface'
      } ${
        interactive
          ? 'transition-colors duration-200 hover:border-primary/40'
          : ''
      } ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}

export interface PageHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  align?: 'left' | 'center';
}

export function PageHeader({
  kicker,
  title,
  description,
  actions,
  align = 'left',
}: PageHeaderProps) {
  if (align === 'center') {
    return (
      <Stack gap="sm" align="center" className="text-center max-w-3xl mx-auto">
        {kicker ? (
          <p className="text-sm font-medium text-accent">{kicker}</p>
        ) : null}
        <h1 className="text-foreground">{title}</h1>
        {description ? (
          <p className="text-base text-muted max-w-2xl">{description}</p>
        ) : null}
        {actions ? <div className="pt-2">{actions}</div> : null}
      </Stack>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between pb-6 border-b border-border">
      <Stack gap="xs" className="max-w-3xl">
        {kicker ? (
          <p className="text-sm font-medium text-accent">{kicker}</p>
        ) : null}
        <h1 className="text-foreground">{title}</h1>
        {description ? (
          <p className="text-base text-muted max-w-2xl">{description}</p>
        ) : null}
      </Stack>
      {actions ? (
        <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>
      ) : null}
    </div>
  );
}
