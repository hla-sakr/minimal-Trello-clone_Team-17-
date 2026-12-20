//Displays the user's profile picture
//If the picture is unavailable or broken, it displays a circle containing the user's first initial

import { useState } from "react";

// The component receives:
// - user: The current user's information.
// - size: The avatar dimensions, defaulting to 32
// Shows the user's picture, or a coloured circle with their first letter
export default function UserAvatar({ user, size = 32 }) {
    const [failedUrl, setFailedUrl] = useState(""); //remembers a broken image URL

    //It checks whether user exists before accessing its avatar property
    //Checks whether the current avatar URL is different from the URL that previously failed
    const showImage = user?.avatar && failedUrl !== user.avatar;
    const style = { width: size, height: size, fontSize: size * 0.45 };

    if (showImage) {
        return (
            <img
                src={user.avatar}
                alt={user.name}
                style={style}
                className="user-avatar"
                //onError: This event runs if the browser fails to load the image
                //we fall back to the letter instead of showing a broken icon
                onError={() => setFailedUrl(user.avatar)}
            />
        );
    }
    return (
        // If no valid image is available, we display the user's first initial
        <span style={style} className="user-avatar user-avatar-letter">
            {/* user?.name->Safely accesses the user's name / charAt(0)-> Gets the first character
            Displays ? if the name is unavailable or empty */}
            {user?.name?.charAt(0).toUpperCase() || "?"}
        </span>
    );
}