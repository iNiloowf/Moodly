import type { MoodlyIconName } from './icons'
import { ICONS } from './icons'

interface MoodlyIconProps {
  name: MoodlyIconName
  size?: number
  className?: string
  alt?: string
}

export function MoodlyIcon({ name, size = 32, className = '', alt = '' }: MoodlyIconProps) {
  return (
    <img
      src={ICONS[name]}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      className={`inline-block select-none object-contain ${className}`}
    />
  )
}

interface AppLogoProps {
  size?: number
  showText?: boolean
  className?: string
}

export function AppLogo({ size = 40, showText = false, className = '' }: AppLogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <MoodlyIcon name="mood" size={size} alt="Moodly" className="rounded-2xl shadow-soft" />
      {showText && (
        <span className="text-2xl font-extrabold tracking-tight text-gray-800">Moodly</span>
      )}
    </div>
  )
}
