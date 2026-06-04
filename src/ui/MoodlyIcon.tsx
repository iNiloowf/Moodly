import { APP_ICON } from './icons'

interface AppIconProps {
  size?: number
  className?: string
}

export function AppIcon({ size = 40, className = '' }: AppIconProps) {
  return (
    <img
      src={APP_ICON}
      alt="Moodly"
      width={size}
      height={size}
      draggable={false}
      className={`inline-block select-none rounded-2xl object-contain shadow-soft ${className}`}
    />
  )
}
