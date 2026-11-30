interface IconProps {
  className?: string;
  filled?: boolean;
}

export function WigunaEmblem({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M7 18.5C7 13.8 11 10 16 10C21 10 25 13.8 25 18.5V21C25 22.6569 23.6569 24 22 24H10C8.34315 24 7 22.6569 7 21V18.5Z"
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.5C12 6.4 12.8 5.5 12.8 4.5M16 6.8C16 5.6 16.8 4.6 16.8 3.5M20 7.5C20 6.4 20.8 5.5 20.8 4.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M5.5 24H26.5" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

export function MenuGridIcon({ className = "w-5 h-5", filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7.5" height="7.5" rx="2.2" fill={filled ? "currentColor" : "none"} />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2.2" fill={filled ? "currentColor" : "none"} />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2.2" fill={filled ? "currentColor" : "none"} />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2.2" fill={filled ? "currentColor" : "none"} />
    </svg>
  );
}

export function BoardIcon({ className = "w-5 h-5", filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.18 : 0} />
      <path d="M7.5 9h9M7.5 13h6M7.5 17h4" strokeWidth={filled ? "2.2" : "1.9"} />
    </svg>
  );
}

export function QueueClockIcon({ className = "w-5 h-5", filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.18 : 0} />
      <path d="M12 7.5V12l3.2 2" strokeWidth={filled ? "2.3" : "1.9"} />
    </svg>
  );
}

export function PackingIcon({ className = "w-5 h-5", filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path
        d="M9 5H7a2.5 2.5 0 0 0-2.5 2.5v11A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.5-2.5v-11A2.5 2.5 0 0 0 17 5h-2"
        fill={filled ? "currentColor" : "none"}
        fillOpacity={filled ? 0.16 : 0}
      />
      <rect x="9" y="3" width="6" height="4" rx="1.5" fill={filled ? "currentColor" : "none"} />
      <path d="m9 12.5 2.2 2.2 4.2-4.4" strokeWidth={filled ? "2.3" : "1.9"} />
      <path d="M9 17.5h6" />
    </svg>
  );
}

export function CashierIcon({ className = "w-5 h-5", filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2.5" y="5" width="19" height="14" rx="3" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.18 : 0} />
      <path d="M2.5 10h19" strokeWidth={filled ? "2.2" : "1.9"} />
      <path d="M7 14.5h3.5M14.5 14.5h2.5" strokeWidth={filled ? "2.2" : "1.9"} />
    </svg>
  );
}

export function BagIcon({ className = "w-5 h-5", filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path
        d="M6.5 7.5h11l1.2 11.2A2.2 2.2 0 0 1 16.5 21h-9a2.2 2.2 0 0 1-2.2-2.3L6.5 7.5Z"
        fill={filled ? "currentColor" : "none"}
        fillOpacity={filled ? 0.2 : 0}
      />
      <path d="M9 7.5V6a3 3 0 0 1 6 0v1.5" />
      <path d="M9.5 11.5a2.5 2.5 0 0 0 5 0" strokeWidth={filled ? "2.2" : "1.8"} />
    </svg>
  );
}

export function ManageMenuIcon({ className = "w-5 h-5", filled = false }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6.5h16M4 12h10M4 17.5h7" strokeWidth={filled ? "2.2" : "1.9"} />
      <circle cx="17.5" cy="16.5" r="3.5" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.2 : 0} />
      <path d="M17.5 14.8v3.4M15.8 16.5h3.4" />
    </svg>
  );
}

export function SearchIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function CheckIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ArrowRightIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  );
}

export function ResetIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  );
}

export function LogoutIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  );
}

export function GlobeIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </svg>
  );
}

export function QrCodeIcon({ className = "w-16 h-16" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <path d="M14 14h3v3h-3zM19 14h2v2h-2zM14 19h2v2h-2zM18 18h3v3h-3z" />
    </svg>
  );
}

export function EditIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function TrashIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </svg>
  );
}
