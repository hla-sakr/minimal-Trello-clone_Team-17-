import { useState } from "react";

// Shows the user's picture, or a coloured circle with their first letter
export default function UserAvatar({ user, size = 32 }) {
    const [failedUrl, setFailedUrl] = useState(""); //remembers a broken image URL
    const showImage = user?.avatar && failedUrl !== user.avatar;
    const style = { width: size, height: size, fontSize: size * 0.45 };

    if (showImage) {
        return (
            <img
                src={user.avatar}
                alt={user.name}
                style={style}
                className="user-avatar"
                //onError matters: if someone pastes a bad image link, 
                //we fall back to the letter instead of showing a broken icon.
                onError={() => setFailedUrl(user.avatar)}
            />
        );
    }
    return (
        <span style={style} className="user-avatar user-avatar-letter">
            {user?.name?.charAt(0).toUpperCase() || "?"}
        </span>
    );
}