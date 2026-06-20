import React, { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';

if (typeof window !== 'undefined') {
  (window as any).videojs = videojs;
}
import 'videojs-youtube';

export const VideoPlayer = ({ src, type }: { src: string, type: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (!playerRef.current && videoRef.current) {
      const videoElement = videoRef.current;
      playerRef.current = videojs(videoElement, {
        controls: true,
        autoplay: true,
        muted: true, // Needs to be muted to autoplay in most browsers
        responsive: true,
        fluid: true,
        techOrder: type === 'video/youtube' ? ['youtube', 'html5'] : ['html5'],
        sources: [{ src, type }]
      }, () => {
        console.log('player is ready');
      });
    } else if (playerRef.current) {
      const player = playerRef.current;
      player.src({ src, type });
    }
  }, [src, type]);

  useEffect(() => {
    const player = playerRef.current;
    return () => {
      if (player && !player.isDisposed()) {
        player.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  return (
    <div data-vjs-player className="w-full h-full">
      <video ref={videoRef} className="video-js vjs-big-play-centered w-full h-full" />
    </div>
  );
};
