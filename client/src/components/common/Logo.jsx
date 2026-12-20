//Creates a reusable Trello logo that can be displayed in different parts of the application

// The component receives two props:
// - size: Controls the logo dimensions. Default is 28
// - withText: Determines whether to display the word Trello. Default is true
export default function Logo({ size = 28, withText = true }) {
  return (
    <span className="logo">
      <img
        src="/trello-logo-icon.svg"
        alt="Trello"
        className="logo-icon"
        style={{ width: size, height: size }}
      />
      {withText && <span className="logo-text">Trello</span>}
    </span>
  );
}
//AND operator (&&) for conditional rendering