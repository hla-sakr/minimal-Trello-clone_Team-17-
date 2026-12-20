//Creates a reusable Trello logo that can be displayed in different parts of the application

// The component receives two props:
// - size: Controls the logo dimensions. Default is 28
// - withText: Determines whether to display the word Trello. Default is true
export default function Logo({ size = 28, withText = true }) {
  return (
    <span className="logo">
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <rect width="24" height="24" rx="4" fill="#0C66E4" />
        <rect x="4" y="4" width="6.5" height="14" rx="1.2" fill="#fff" />
        <rect x="13.5" y="4" width="6.5" height="8.5" rx="1.2" fill="#fff" />
      </svg>
      {withText && <span className="logo-text">Trello</span>}
    </span>
  );
}
//AND operator (&&) for conditional rendering