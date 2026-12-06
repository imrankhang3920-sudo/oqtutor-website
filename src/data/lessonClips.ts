export interface LessonClip {
  id: string;
  label: string;
  videoSrc: string;
  description: string;
}

/**
 * Single configuration array for the "See a lesson before you book" video gallery.
 * Replace any `videoSrc` path below when final clips are uploaded to /public/videos/.
 */
export const LESSON_CLIPS: LessonClip[] = [
  {
    id: 'noorani-qaida',
    label: 'Noorani Qaida for kids',
    videoSrc: '/videos/oqtutor-class-01.mp4',
    description: 'One-to-one Noorani Qaida lesson helping young kids master Arabic letters and pronunciation.',
  },
  {
    id: 'tajweed-correction',
    label: 'Tajweed correction',
    videoSrc: '/videos/oqtutor-class-02.mp4',
    description: 'Live Tajweed correction with a certified Quran teacher guiding Makharij and recitation rules.',
  },
  {
    id: 'hifz-revision',
    label: 'Hifz revision',
    videoSrc: '/videos/oqtutor-class-03.mp4',
    description: 'Structured one-to-one Hifz revision session reviewing memorized verses with a tutor.',
  },
  {
    id: 'adult-beginner',
    label: 'Adult beginner lesson',
    videoSrc: '/videos/oqtutor-class-04.mp4',
    description: 'Supportive one-to-one Quran reading class tailored for adult beginners starting from scratch.',
  },
  {
    id: 'nazra-reading',
    label: 'Nazra reading',
    videoSrc: '/videos/oqtutor-class-05.mp4',
    description: 'Fluent Nazra Quran reading practice with real-time guidance on pace and clarity.',
  },
  {
    id: 'female-tutor',
    label: 'Class with a female tutor',
    videoSrc: '/videos/oqtutor-class-06.mp4',
    description: 'Private online lesson taught by an experienced female Quran tutor for sisters and children.',
  },
];
