import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(hours: number): string {
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  
  if (wholeHours === 0) {
    return `${minutes}m`;
  }
  if (minutes === 0) {
    return `${wholeHours}h`;
  }
  return `${wholeHours}h ${minutes}m`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);

  if (diffMins < 60) {
    return `${diffMins}m ago`;
  } else if (diffHours < 24) {
    return `${diffHours}h ago`;
  } else {
    return `${diffDays}d ago`;
  }
}

export function getMotilityScore(transitTimeHours: number): {
  score: 'slow' | 'normal' | 'fast';
  label: string;
  color: string;
  description: string;
} {
  if (transitTimeHours > 48) {
    return {
      score: 'slow',
      label: 'Slow Motility',
      color: 'text-amber-500',
      description: 'Your transit time is slower than optimal. This may indicate constipation or delayed gastric emptying.',
    };
  } else if (transitTimeHours < 12) {
    return {
      score: 'fast',
      label: 'Fast Motility',
      color: 'text-orange-500',
      description: 'Your transit time is faster than optimal. This may indicate malabsorption or hypermotility.',
    };
  } else {
    return {
      score: 'normal',
      label: 'Normal Motility',
      color: 'text-emerald-500',
      description: 'Your transit time is in the optimal range. Great job maintaining healthy gut motility!',
    };
  }
}

export function getBristolDescription(type: number): string {
  const descriptions: Record<number, { name: string; description: string; indication: string }> = {
    1: { name: 'Separate Hard Lumps', description: 'Hard to pass, like nuts', indication: 'Severe constipation' },
    2: { name: 'Sausage-shaped but Lumpy', description: 'Like a lumpy sausage', indication: 'Mild constipation' },
    3: { name: 'Sausage with Cracks', description: 'Like a sausage with cracks', indication: 'Normal' },
    4: { name: 'Smooth Soft Sausage', description: 'Like a smooth soft sausage', indication: 'Normal (ideal)' },
    5: { name: 'Soft Blobs', description: 'Soft blobs with clear edges', indication: 'Lacking fiber' },
    6: { name: 'Fluffy Pieces', description: 'Fluffy pieces with ragged edges', indication: 'Mild diarrhea' },
    7: { name: 'Watery', description: 'Watery, no solid pieces', indication: 'Severe diarrhea' },
  };
  return descriptions[type]?.description || '';
}

export function getBristolName(type: number): string {
  const names: Record<number, string> = {
    1: 'Separate Hard Lumps',
    2: 'Sausage-shaped but Lumpy',
    3: 'Sausage with Cracks',
    4: 'Smooth Soft Sausage',
    5: 'Soft Blobs',
    6: 'Fluffy Pieces',
    7: 'Watery',
  };
  return names[type] || '';
}

export function getBristolIndication(type: number): string {
  const indications: Record<number, string> = {
    1: 'Severe constipation',
    2: 'Mild constipation',
    3: 'Normal',
    4: 'Normal (ideal)',
    5: 'Lacking fiber',
    6: 'Mild diarrhea',
    7: 'Severe diarrhea',
  };
  return indications[type] || '';
}

export function calculateTimeElapsed(startTime: string): number {
  const start = new Date(startTime).getTime();
  const now = Date.now();
  return Math.max(0, now - start);
}

export function getGutFriendlinessColor(score: number): string {
  if (score >= 80) return 'text-emerald-500 bg-emerald-500/10';
  if (score >= 60) return 'text-lime-500 bg-lime-500/10';
  if (score >= 40) return 'text-yellow-500 bg-yellow-500/10';
  if (score >= 20) return 'text-orange-500 bg-orange-500/10';
  return 'text-red-500 bg-red-500/10';
}

export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
