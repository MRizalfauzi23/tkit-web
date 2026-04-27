import * as React from 'react';
import { cn } from '@/lib/utils';

type MarqueeProps = React.HTMLAttributes<HTMLDivElement> & {
    pauseOnHover?: boolean;
    reverse?: boolean;
};

export function Marquee({
    className,
    children,
    pauseOnHover = false,
    reverse = false,
    ...props
}: MarqueeProps) {
    const [isPaused, setIsPaused] = React.useState(false);

    return (
        <div
            className={cn('relative flex overflow-hidden [--duration:40s]', className)}
            onMouseEnter={pauseOnHover ? () => setIsPaused(true) : undefined}
            onMouseLeave={pauseOnHover ? () => setIsPaused(false) : undefined}
            {...props}
        >
            <style>{`
                @keyframes marquee-slide {
                    from { transform: translateX(0); }
                    to { transform: translateX(-100%); }
                }
            `}</style>
            {[0, 1].map((copy) => (
                <div
                    key={copy}
                    aria-hidden={copy === 1}
                    className="marquee-track flex w-max shrink-0 items-center justify-start gap-6"
                    style={{
                        animationName: 'marquee-slide',
                        animationDuration: 'var(--duration)',
                        animationTimingFunction: 'linear',
                        animationIterationCount: 'infinite',
                        animationDirection: reverse ? 'reverse' : 'normal',
                        animationPlayState: pauseOnHover && isPaused ? 'paused' : 'running',
                    }}
                >
                    {children}
                </div>
            ))}
        </div>
    );
}
