import React from 'react';
import { motion } from 'framer-motion';
import { getEmotionAvatar } from '@/data/mockData';

interface EmotionAvatarProps {
  memberId: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = {
  sm: 'w-10 h-10 text-lg',
  md: 'w-14 h-14 text-2xl',
  lg: 'w-20 h-20 text-4xl',
};

const moodColors: Record<string, string> = {
  stellar: 'from-primary/30 to-primary/10 border-primary/30',
  happy: 'from-success/30 to-success/10 border-success/30',
  thinking: 'from-warning/30 to-warning/10 border-warning/30',
  worried: 'from-accent/30 to-accent/10 border-accent/30',
  stressed: 'from-destructive/30 to-destructive/10 border-destructive/30',
};

export default function EmotionAvatar({ memberId, size = 'md' }: EmotionAvatarProps) {
  const { emoji, mood, message } = getEmotionAvatar(memberId);

  return (
    <div className="flex items-center gap-3">
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        className={`${sizes[size]} rounded-full bg-gradient-to-br ${moodColors[mood]} border flex items-center justify-center`}
      >
        {emoji}
      </motion.div>
      {size !== 'sm' && (
        <p className="text-xs text-muted-foreground max-w-[180px]">{message}</p>
      )}
    </div>
  );
}

