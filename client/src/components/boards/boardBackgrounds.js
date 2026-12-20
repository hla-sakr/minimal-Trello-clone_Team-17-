//Member(2) - Hla
//The board backgrounds. The key is what the database stores, the value is the CSS.
export const BACKGROUNDS = {
    blue: "linear-gradient(135deg, #0c66e4, #09326c)",
    sky: "linear-gradient(135deg, #1d7afc, #00c2e0)",
    purple: "linear-gradient(135deg, #6e5dc6, #e774bb)",
    sunset: "linear-gradient(135deg, #5e4db2, #cd519d)",
    green: "linear-gradient(135deg, #1f845a, #4bce97)",
    red: "linear-gradient(135deg, #c9372c, #f87168)",
};

export const DEFAULT_BACKGROUND = "blue";

//falls back to the default if a board has no (or an unknown) background
export const backgroundOf = (key) => BACKGROUNDS[key] || BACKGROUNDS[DEFAULT_BACKGROUND];