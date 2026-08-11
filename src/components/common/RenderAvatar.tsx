import React from 'react';

interface RenderAvatarProps {
  avatar?: string;
  name?: string;
  className?: string;
  sizeClass?: string;
}

export const RenderAvatar: React.FC<RenderAvatarProps> = ({
  avatar,
  name = '',
  className = '',
  sizeClass = 'w-8 h-8',
}) => {
  if (!avatar) {
    return <span className={`inline-block ${className}`}>👤</span>;
  }

  if (avatar.startsWith('http://') || avatar.startsWith('https://')) {
    return (
      <img
        src={avatar}
        alt={name || 'Avatar'}
        className={`${sizeClass} rounded-full object-cover border border-slate-300 dark:border-slate-700 inline-block ${className}`}
        referrerPolicy="no-referrer"
      />
    );
  }

  return <span className={`inline-block ${className}`}>{avatar}</span>;
};
