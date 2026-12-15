import "./cardDetails.css";

// Popup window for a card. Other members put their parts inside as children
export default function CardModal({ card, onClose, children }) {
    // no card selected, nothing to show
    if (!card) return null;

    return (
        // clicking the dark background closes the popup
        <div className="card-details-backdrop" onClick={onClose}>
            {/* clicks inside the white box must not close it */}
            <div className="card-details-box" onClick={(e) => e.stopPropagation()}>
                <button
                    type="button"
                    className="card-details-close"
                    onClick={onClose}
                >
                    Close
                </button>
                {children}
            </div>
        </div>
    );
}