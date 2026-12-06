'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import { LESSON_CLIPS, LessonClip } from '@/data/lessonClips';
import './LessonVideoGallery.css';

export default function LessonVideoGallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [shouldLoadMetadata, setShouldLoadMetadata] = useState(false);
  const [activeClip, setActiveClip] = useState<LessonClip | null>(null);
  const [modalVideoError, setModalVideoError] = useState(false);
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    setCanScrollPrev(scrollLeft > 4);
    setCanScrollNext(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  // Lazy-enable metadata loading only when section approaches viewport
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    if (typeof IntersectionObserver === 'undefined') {
      const frameId = requestAnimationFrame(() => setShouldLoadMetadata(true));
      return () => cancelAnimationFrame(frameId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadMetadata(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px 0px' }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const handleResize = () => updateScrollButtons();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updateScrollButtons]);

  const scrollTrackBy = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const firstSlide = track.querySelector<HTMLElement>('.oq-gallery-slide');
    const step = firstSlide ? firstSlide.offsetWidth + 20 : 260;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    track.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  const openModal = (clip: LessonClip, triggerEl: HTMLButtonElement) => {
    lastTriggerRef.current = triggerEl;
    setModalVideoError(false);
    setActiveClip(clip);
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !activeClip) return;

    if (!dialog.open) {
      dialog.showModal();
    }

    const video = modalVideoRef.current;
    if (video) {
      video.muted = false;
      video.currentTime = 0;
      video.play().catch(() => {
        // Controls remain visible if browser blocks unmuted playback
      });
    }
  }, [activeClip]);

  const releaseModalMedia = useCallback(() => {
    const video = modalVideoRef.current;
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    setActiveClip(null);
    setModalVideoError(false);

    const trigger = lastTriggerRef.current;
    if (trigger) {
      requestAnimationFrame(() => {
        trigger.focus();
      });
    }
  }, []);

  const closeModal = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    } else {
      releaseModalMedia();
    }
  };

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      closeModal();
    }
  };

  const handleTrackKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollTrackBy(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollTrackBy(-1);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="see-a-lesson"
      aria-labelledby="oq-lesson-gallery-heading"
      aria-describedby="oq-lesson-gallery-seo-desc"
      className="oq-gallery-section"
    >
      <div className="oq-gallery-container">
        <div className="oq-gallery-header">
          <div className="oq-eyebrow">Inside Our Live Classes</div>
          <h2 id="oq-lesson-gallery-heading" className="oq-heading">
            See a lesson before you book
          </h2>
          <div className="oq-accent-bar" aria-hidden="true" />
          <p className="oq-subtext">
            Short clips from real one-to-one Quran classes. Tap any video to watch it with sound.
          </p>
          <p id="oq-lesson-gallery-seo-desc" className="oq-sr-only">
            Preview six short sample clips of OQTutor live one-to-one online Quran lessons covering Noorani Qaida for kids, Tajweed correction, Hifz revision, adult beginner lessons, Nazra reading, and classes with a female Quran tutor.
          </p>
        </div>

        <div className="oq-carousel-shell">
          <div className="oq-nav-controls" aria-label="Lesson video carousel controls">
            <button
              type="button"
              className="oq-nav-btn"
              onClick={() => scrollTrackBy(-1)}
              disabled={!canScrollPrev}
              aria-label="Previous lesson videos"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="oq-nav-btn"
              onClick={() => scrollTrackBy(1)}
              disabled={!canScrollNext}
              aria-label="Next lesson videos"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            ref={trackRef}
            className="oq-gallery-track"
            onScroll={updateScrollButtons}
            onKeyDown={handleTrackKeyDown}
            role="region"
            aria-label="Sample one-to-one Quran class videos"
          >
            {LESSON_CLIPS.map((clip) => {
              const hasThumbError = Boolean(thumbErrors[clip.id]);
              return (
                <div key={clip.id} className="oq-gallery-slide">
                  <button
                    type="button"
                    className="oq-video-card"
                    onClick={(e) => openModal(clip, e.currentTarget)}
                    aria-label={`Watch ${clip.label} lesson video with sound`}
                  >
                    {!hasThumbError ? (
                      <video
                        className="oq-video-thumb"
                        src={shouldLoadMetadata ? `${clip.videoSrc}#t=0.5` : undefined}
                        preload={shouldLoadMetadata ? 'metadata' : 'none'}
                        muted
                        playsInline
                        disablePictureInPicture
                        aria-hidden="true"
                        onError={() =>
                          setThumbErrors((prev) => ({ ...prev, [clip.id]: true }))
                        }
                      />
                    ) : (
                      <div className="oq-video-fallback" aria-hidden="true">
                        <span className="oq-video-fallback-tag">1-on-1 Clip</span>
                      </div>
                    )}

                    <span className="oq-play-badge" aria-hidden="true">
                      <Play className="h-6 w-6 fill-current ml-0.5" />
                    </span>

                    <span className="oq-card-overlay">
                      <span className="oq-card-label">{clip.label}</span>
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="oq-cta-wrap">
          <Link href="/book-free-trial" className="oq-cta-button">
            <span>Start your 3-day free trial</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        className="oq-dialog"
        aria-labelledby="oq-dialog-title"
        aria-modal="true"
        onClose={releaseModalMedia}
        onClick={handleBackdropClick}
      >
        {activeClip && (
          <div className="oq-dialog-surface">
            <div className="oq-dialog-header">
              <p id="oq-dialog-title" className="oq-dialog-title">
                {activeClip.label}
              </p>
              <button
                type="button"
                className="oq-dialog-close"
                onClick={closeModal}
                aria-label="Close video modal"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="oq-dialog-media">
              {!modalVideoError ? (
                <video
                  ref={modalVideoRef}
                  className="oq-dialog-video"
                  src={activeClip.videoSrc}
                  controls
                  playsInline
                  autoPlay
                  preload="auto"
                  onError={() => setModalVideoError(true)}
                />
              ) : (
                <div className="oq-dialog-empty">
                  <p>
                    Preview clip for <strong>{activeClip.label}</strong> is being prepared.
                    Upload the video file to <code>{activeClip.videoSrc}</code> to enable playback.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
