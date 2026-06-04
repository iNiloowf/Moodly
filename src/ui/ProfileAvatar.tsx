import { getInitials } from '../utils/profile'

interface ProfileAvatarProps {
  name: string
  avatar?: string
  size?: number
  className?: string
}

export function ProfileAvatar({ name, avatar, size = 48, className = '' }: ProfileAvatarProps) {
  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name}
        width={size}
        height={size}
        className={`rounded-full object-cover shadow-soft ${className}`}
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-gradient-to-br from-lavender-200 to-lavender-300 font-extrabold text-white shadow-soft ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {getInitials(name)}
    </div>
  )
}
