'use client';
import Image from 'next/image';
export default function VideoPlayer({
    url,
    playing,
    onToggle,
    className,
}: {
    url: string;
    playing: boolean;
    onToggle: () => void;
    className: string;
}) {
    const embedUrl = `${url}?controls=0`;
    return (
        <div className={className}>
            <iframe
                title="Video"
                src={playing ? `${embedUrl}&autoplay=1&volume=0&background=1` : embedUrl}
                className="absolute left-0 top-0 size-full"
                allow="autoplay; fullscreen"
                style={{pointerEvents: playing ? 'auto' : 'none'}}
                allowFullScreen
            />
            <button
                type="button"
                aria-label={playing ? 'Pause' : 'Play'}
                className={`${playing ? 'invisible group-hover:visible' : 'z-20'} absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-white p-6`}
                onClick={onToggle}
            >
                <Image
                    unoptimized
                    src={
                        playing
                            ? 'https://yazid.cdn.prismic.io/yazid/ZqJUPh5LeNNTxfmG_pauze-svgrepo-com-1-.svg'
                            : 'https://yazid.cdn.prismic.io/yazid/ZqJUex5LeNNTxfmK_play-svgrepo-com-1-.svg'
                    }
                    alt={playing ? 'Pause' : 'Play'}
                    width={64}
                    height={64}
                />
            </button>
        </div>
    );
}
