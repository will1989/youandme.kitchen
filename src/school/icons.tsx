import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function Svg({ size = 20, children, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  )
}

export function WokMark({ size = 30, ...props }: IconProps) {
  return (
    <Svg size={size} strokeWidth="1.8" {...props}>
      <path d="M3.5 11.5h17c-.8 4.4-4 7.2-8.5 7.2s-7.7-2.8-8.5-7.2Z" fill="currentColor" stroke="none" />
      <path d="M20.3 11.5h2.2" />
      <path d="M12 3.6c1.5 1.6.2 2.7.8 4.2.4 1 1.4 1.2 1.8 2.3-2 .2-3.6-.8-3.8-2.6-.1-1.2.5-2.1 1.2-3.9Z" fill="currentColor" stroke="none" />
      <path d="M8.3 21h7.4" />
    </Svg>
  )
}

export function MenuIcon({ size = 22, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </Svg>
  )
}

export function CloseIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Svg>
  )
}

export function ArrowRightIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M4 12h15M13 6l6 6-6 6" />
    </Svg>
  )
}

export function ArrowLeftIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M20 12H5M11 6l-6 6 6 6" />
    </Svg>
  )
}

export function ArrowUpRightIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
  )
}

export function HeartIcon({ size = 20, filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <Svg size={size} {...props}>
      <path
        d="M12 20.5S3.8 15.7 3.8 9.3A4.6 4.6 0 0 1 12 6.2a4.6 4.6 0 0 1 8.2 3.1c0 6.4-8.2 11.2-8.2 11.2Z"
        fill={filled ? 'currentColor' : 'none'}
      />
    </Svg>
  )
}

export function ClockIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </Svg>
  )
}

export function SearchIcon({ size = 19, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.2 4.2" />
    </Svg>
  )
}

export function CheckIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="m4.5 12.5 4.8 4.8L19.5 6.8" />
    </Svg>
  )
}

export function SparkIcon({ size = 20, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M12 2.5c.7 5.4 3.8 8.3 9 9-5.2.7-8.3 3.6-9 9-.7-5.4-3.8-8.3-9-9 5.2-.7 8.3-3.6 9-9Z" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function PlayIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" stroke="none" />
    </Svg>
  )
}

export function PauseIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M8 5v14M16 5v14" strokeWidth="2.4" />
    </Svg>
  )
}

export function ResetIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M4 4v6h6" />
      <path d="M5.2 15a8 8 0 1 0 .9-7.4L4 10" />
    </Svg>
  )
}

export function UtensilsIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M7 3v7M4.5 3v4.2a2.5 2.5 0 0 0 5 0V3M7 10v11" />
      <path d="M17.5 3c-2 2.7-2.8 5.5-2.5 8.5h2.5V21M17.5 3v8.5" />
    </Svg>
  )
}

export function LeafIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <path d="M20 4C10 4 4 8 4 14.5A5.5 5.5 0 0 0 9.5 20C16 20 20 14 20 4Z" />
      <path d="M4 20c3-5 7-8 12-10" />
    </Svg>
  )
}

export function TimerIcon({ size = 18, ...props }: IconProps) {
  return (
    <Svg size={size} {...props}>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.7v3.8l2.3 1.6M9.5 2.5h5" />
    </Svg>
  )
}
