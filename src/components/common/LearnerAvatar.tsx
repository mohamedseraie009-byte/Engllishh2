interface LearnerAvatarProps {
  avatarImage?: string;
  avatarEmoji: string;
  alt: string;
  className?: string;
  emojiClassName?: string;
}

export function LearnerAvatar({
  avatarImage,
  avatarEmoji,
  alt,
  className = 'h-11 w-11 rounded-2xl',
  emojiClassName = 'text-2xl',
}: LearnerAvatarProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden border border-[var(--lk-border)] bg-[var(--lk-surface)] ${className}`}
    >
      {avatarImage ? (
        <img src={avatarImage} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <span className={emojiClassName} aria-hidden="true">
          {avatarEmoji}
        </span>
      )}
    </span>
  );
}
