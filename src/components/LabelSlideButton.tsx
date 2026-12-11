import * as React from 'react';
import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useAnimate, useReducedMotion, type Transition } from 'motion/react';

const borderColorOf = (b: { borderColor?: string } | undefined): string =>
  b?.borderColor ?? 'transparent';

const borderBoxOf = (
  b: React.CSSProperties | undefined
): React.CSSProperties => {
  if (!b) return {};
  const { borderColor: _ignored, ...rest } = b;
  return rest;
};

const DEFAULT_TRANSITION: Transition = {
  type: 'tween',
  duration: 0.35,
  ease: [0.16, 1, 0.3, 1],
};

const ICON_TRANSITION: Transition = { duration: 0.25, ease: 'easeInOut' };

export type LabelSlideColors = {
  fill?: string;
  textColor?: string;
  hoverFill?: string;
  hoverTextColor?: string;
};

const COLOR_DEFAULTS: Required<LabelSlideColors> = {
  fill: '#0299FCED',
  textColor: '#FFFAFA',
  hoverFill: '#E8EF08',
  hoverTextColor: '#660202',
};

const ICON_DEFAULTS: LabelSlideIconSettings & {
  size: number;
  padding: number;
  angle: number;
  restSymbol: string;
  hoverSymbol: string;
  color: string;
  hoverColor: string;
  background: string;
  hoverBackground: string;
} = {
  background: '#2C2E2F',
  color: '#DB6363',
  hoverBackground: '#8F89898F',
  hoverColor: '#CD6565',
  restSymbol: '🙃',
  hoverSymbol: '😁',
  size: 18,
  padding: 7,
  angle: 315,
};

const DEFAULT_FONT: React.CSSProperties = {
  fontFamily: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  fontSize: 14,
  fontWeight: 600,
  letterSpacing: '0.03em',
  lineHeight: '1.2em',
};

const radiusFromPercent = (w: number, h: number, pct: number) =>
  (Math.min(w, h) / 2) * (Math.max(0, Math.min(100, pct)) / 100);

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const normalizeAngle = (deg: number | string | undefined): number => {
  const parsed = typeof deg === 'number' ? deg : parseFloat(String(deg ?? ''));
  if (!Number.isFinite(parsed)) return ICON_DEFAULTS.angle;
  return ((parsed % 360) + 360) % 360;
};

const srcOf = (img: unknown): string => {
  if (typeof img === 'string') return img;
  if (img && typeof img === 'object' && 'src' in img) {
    const src = (img as { src?: unknown }).src;
    return typeof src === 'string' ? src : '';
  }
  return '';
};

const ARROW_ANGLES: Record<string, number> = {
  '↗': 315,
  '→': 0,
  '↘': 45,
  '↓': 90,
  '↙': 135,
  '←': 180,
  '↖': 225,
  '↑': 270,
};

const arrowAngleOf = (symbol: string): number | undefined =>
  ARROW_ANGLES[symbol.trim()];

export interface LabelSlideIconSettings {
  type?: 'symbol' | 'image';
  restSymbol?: string;
  hoverSymbol?: string;
  restImage?: string | { src: string };
  hoverImage?: string | { src: string };
  color?: string;
  hoverColor?: string;
  size?: number;
  padding?: number;
  rounded?: number;
  background?: string;
  hoverBackground?: string;
  angle?: number;
  side?: 'left' | 'right';
  position?: 'left' | 'right';
}

export interface LabelSlideButtonProps {
  label?: string;
  showText?: boolean;
  textSide?: 'top' | 'bottom';
  font?: React.CSSProperties;
  padding?: string;
  rounded?: number;
  colors?: LabelSlideColors;
  border?: React.CSSProperties;
  hoverBorderColor?: string;
  addIcon?: boolean;
  icon?: LabelSlideIconSettings;
  gap?: number;
  link?: string;
  download?: string;
  transition?: Transition;
  newTab?: boolean;
  disabled?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement | HTMLAnchorElement>;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_BORDER: React.CSSProperties = {
  borderColor: '#FFFFFF',
  borderStyle: 'solid',
  borderWidth: 0,
};

export function LabelSlideButton(props: LabelSlideButtonProps) {
  const {
    label = 'INSTALL',
    showText = true,
    textSide = 'top',
    font,
    padding = '8px 18px 8px 8px',
    rounded = 100,
    colors,
    border = DEFAULT_BORDER,
    hoverBorderColor = '#343131',
    addIcon = true,
    icon = ICON_DEFAULTS,
    gap = 12,
    link,
    download,
    transition = DEFAULT_TRANSITION,
    newTab = false,
    disabled = false,
    onClick,
    className,
    style,
  } = props;

  const {
    type: iconType = 'symbol',
    restSymbol = ICON_DEFAULTS.restSymbol,
    hoverSymbol = ICON_DEFAULTS.hoverSymbol,
    restImage,
    hoverImage,
    color: iconColor = ICON_DEFAULTS.color,
    hoverColor: hoverIconColor = ICON_DEFAULTS.hoverColor,
    size: iconSizeProp = ICON_DEFAULTS.size,
    padding: iconPaddingProp = ICON_DEFAULTS.padding,
    rounded: iconRounded = 100,
    background: iconBg = ICON_DEFAULTS.background,
    hoverBackground: hoverIconBg = ICON_DEFAULTS.hoverBackground,
    angle: moveAngleProp = ICON_DEFAULTS.angle,
    side: iconSideProp,
    position: iconPositionLegacy,
  } = icon;

  const iconPosition = iconSideProp ?? iconPositionLegacy ?? 'left';

  const [scope, animate] = useAnimate();
  const labelUpRef = useRef<HTMLSpanElement>(null);
  const labelDownRef = useRef<HTMLSpanElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const iconOutRef = useRef<HTMLSpanElement>(null);
  const iconInRef = useRef<HTMLSpanElement>(null);
  const hovered = useRef(false);
  const reducedMotion = useReducedMotion();

  useIsoLayoutEffect(() => {
    const root = scope.current as HTMLElement | null;
    if (!root) return;
    const applyRadius = () => {
      const w = root.offsetWidth;
      const h = root.offsetHeight;
      if (!w || !h) return;
      root.style.borderRadius = `${radiusFromPercent(w, h, rounded)}px`;
    };
    applyRadius();
    const ro = new ResizeObserver(applyRadius);
    ro.observe(root);
    return () => ro.disconnect();
  }, [scope, rounded, padding, showText, label]);

  const fontStyles = { ...DEFAULT_FONT, ...(font ?? {}) };

  const glyphSize = Math.max(1, Math.round(iconSizeProp));
  const iconRadius = radiusFromPercent(glyphSize, glyphSize, iconRounded);
  const iconPadding = Math.max(0, Math.round(iconPaddingProp));
  const badgeSize = glyphSize + iconPadding * 2;
  const badgeRadius = `${Math.max(0, Math.min(100, Math.round(iconRounded))) / 2}%`;

  const moveAngle = normalizeAngle(moveAngleProp);
  const travel = (glyphSize + 2) * 1.5;
  const travelX = Math.cos((moveAngle * Math.PI) / 180) * travel;
  const travelY = Math.sin((moveAngle * Math.PI) / 180) * travel;

  const labelExit = textSide === 'bottom' ? '100%' : '-100%';
  const labelEnter = textSide === 'bottom' ? '-100%' : '100%';

  const { fill, textColor, hoverFill, hoverTextColor } = {
    ...COLOR_DEFAULTS,
    ...(colors ?? {}),
  };

  const resolvedHoverBorderColor = hoverBorderColor ?? borderColorOf(border);

  const opts = useCallback(
    (): Transition => (reducedMotion ? { duration: 0 } : transition),
    [reducedMotion, transition]
  );

  const apply = useCallback(
    (toHover: boolean, instant: boolean) => {
      const t: Transition = instant ? { duration: 0 } : opts();
      const it: Transition =
        instant || reducedMotion ? { duration: 0 } : ICON_TRANSITION;

      const rootColors = {
        backgroundColor: toHover ? hoverFill : fill,
        color: toHover ? hoverTextColor : textColor,
        borderColor: toHover ? resolvedHoverBorderColor : borderColorOf(border),
      };
      const badgeColors = {
        backgroundColor: toHover ? hoverIconBg : iconBg,
        color: toHover ? hoverIconColor : iconColor,
      };

      if (instant) {
        Object.assign(scope.current?.style ?? {}, rootColors);
        Object.assign(badgeRef.current?.style ?? {}, badgeColors);
      }

      if (scope.current && !instant)
        animate(scope.current, rootColors as Record<string, string>, t);
      if (labelUpRef.current)
        animate(
          labelUpRef.current,
          { y: toHover ? labelExit : '0%' },
          t
        );
      if (labelDownRef.current)
        animate(
          labelDownRef.current,
          { y: toHover ? '0%' : labelEnter },
          t
        );
      if (badgeRef.current && !instant)
        animate(badgeRef.current, badgeColors as Record<string, string>, t);
      if (iconOutRef.current)
        animate(
          iconOutRef.current,
          {
            x: toHover ? travelX : 0,
            y: toHover ? travelY : 0,
            opacity: toHover ? 0 : 1,
          },
          it
        );
      if (iconInRef.current)
        animate(
          iconInRef.current,
          {
            x: toHover ? 0 : -travelX,
            y: toHover ? 0 : -travelY,
            opacity: toHover ? 1 : 0,
          },
          it
        );
    },
    [
      animate,
      scope,
      opts,
      reducedMotion,
      fill,
      hoverFill,
      textColor,
      hoverTextColor,
      border,
      resolvedHoverBorderColor,
      iconBg,
      hoverIconBg,
      iconColor,
      hoverIconColor,
      travelX,
      travelY,
      labelExit,
      labelEnter,
    ]
  );

  useIsoLayoutEffect(() => {
    if (hovered.current) return;
    apply(false, true);
  }, [apply, showText, addIcon, label]);

  const onEnter = () => {
    if (disabled) return;
    hovered.current = true;
    apply(true, false);
  };

  const onLeave = () => {
    hovered.current = false;
    apply(false, false);
    if (scope.current) animate(scope.current, { scale: 1 }, opts());
  };

  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    if (e.currentTarget.matches(':focus-visible')) onEnter();
  };

  const onBlur = () => {
    if (hovered.current) onLeave();
  };

  const isLink = typeof link === 'string' && link.length > 0;

  const renderIcon = (symbol: string, image: unknown) => {
    const src = srcOf(image);
    if (iconType === 'image' && src)
      return (
        <img
          src={src}
          alt=""
          aria-hidden
          draggable={false}
          style={{
            width: glyphSize,
            height: glyphSize,
            objectFit: iconRadius > 0 ? 'cover' : 'contain',
            borderRadius: Math.min(iconRadius, glyphSize / 2),
            display: 'block',
            pointerEvents: 'none',
          }}
        />
      );

    const arrowAngle = iconType === 'symbol' ? arrowAngleOf(symbol) : undefined;
    if (arrowAngle !== undefined) {
      const rotation = arrowAngle - 315;
      return (
        <svg
          width={glyphSize}
          height={glyphSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{
            display: 'block',
            transform: `rotate(${rotation}deg)`,
            pointerEvents: 'none',
          }}
        >
          <path d="M7 17L17 7" />
          <path d="M7 7h10v10" />
        </svg>
      );
    }

    return (
      <span
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: glyphSize,
          lineHeight: 1,
          color: 'currentColor',
          fontFamily: 'inherit',
          whiteSpace: 'nowrap',
        }}
      >
        {symbol}
      </span>
    );
  };

  const sharedStyle: React.CSSProperties = {
    display: 'inline-flex',
    flexDirection: iconPosition === 'left' ? 'row-reverse' : 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: showText && addIcon ? `${gap}px` : 0,
    padding,
    ...borderBoxOf(border),
    textDecoration: 'none',
    cursor: disabled ? 'wait' : 'pointer',
    opacity: disabled ? 0.85 : 1,
    overflow: 'hidden',
    position: 'relative',
    userSelect: 'none',
    boxSizing: 'border-box',
    willChange: 'transform',
    ...fontStyles,
    minWidth: 'min-content',
    minHeight: 'min-content',
    ...style,
  };

  const innerContent = (
    <>
      {showText && (
        <span
          style={{
            position: 'relative',
            display: 'inline-block',
            overflow: 'hidden',
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{ visibility: 'hidden' }}>{label}</span>
          <span
            ref={labelUpRef}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {label}
          </span>
          <span
            ref={labelDownRef}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `translateY(${labelEnter})`,
            }}
          >
            {label}
          </span>
        </span>
      )}

      {addIcon && (
        <span
          ref={badgeRef}
          style={{
            position: 'relative',
            flexShrink: 0,
            width: badgeSize,
            height: badgeSize,
            borderRadius: badgeRadius,
            overflow: 'hidden',
          }}
        >
          <span
            ref={iconOutRef}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {renderIcon(restSymbol, restImage)}
          </span>
          <span
            ref={iconInRef}
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
            }}
          >
            {renderIcon(hoverSymbol, hoverImage)}
          </span>
        </span>
      )}
    </>
  );

  if (isLink) {
    return (
      <a
        ref={scope}
        href={link}
        download={download}
        target={newTab ? '_blank' : undefined}
        rel={newTab ? 'noopener noreferrer' : undefined}
        aria-label={showText ? undefined : label || undefined}
        onClick={onClick}
        onPointerEnter={onEnter}
        onPointerLeave={onLeave}
        onPointerCancel={onLeave}
        onFocus={onFocus}
        onBlur={onBlur}
        onPointerDown={() =>
          !disabled && scope.current && animate(scope.current, { scale: 0.97 }, opts())
        }
        onPointerUp={() =>
          scope.current && animate(scope.current, { scale: 1 }, opts())
        }
        className={className}
        style={sharedStyle}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      ref={scope}
      type="button"
      disabled={disabled}
      aria-label={showText ? undefined : label || undefined}
      onClick={onClick}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onPointerCancel={onLeave}
      onFocus={onFocus}
      onBlur={onBlur}
      onPointerDown={() =>
        !disabled && scope.current && animate(scope.current, { scale: 0.97 }, opts())
      }
      onPointerUp={() =>
        scope.current && animate(scope.current, { scale: 1 }, opts())
      }
      className={className}
      style={sharedStyle}
    >
      {innerContent}
    </button>
  );
}

export default LabelSlideButton;
