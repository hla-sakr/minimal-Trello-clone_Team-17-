import "./cardDetails.css";

// Shows one label as a small coloured tag with its name
export default function LabelChip({ label }) {
    return (
        <span className="label-chip" style={{ background: label.color }}>
            {label.name}
        </span>
    );
}
