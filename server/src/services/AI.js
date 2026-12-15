import axios from "axios";

export async function summarizeText(text) {
    const key = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

    if (!key) {
        console.error("GEMINI_API_KEY is missing!");
        return null;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

    try {
        const response = await axios.post(
            url,
            {
                contents: [
                    {
                        parts: [
                            {
                                text: "Summarize these comments in 3-5 short sentences:\n\n" + text
                            }
                        ]
                    }
                ]
            },
            {
                headers: {
                    "x-goog-api-key": key
                },
                timeout: 15000
            }
        );

        const summary = response.data.candidates?.[0]?.content?.parts
            ?.map(part => part.text || "")
            .join("")
            .trim();

        if (!summary) {
            console.error("Gemini returned no summary:", response.data);
            return null;
        }

        return summary;

    } catch (error) {
        console.error("Gemini API error:");

        console.error("Message:", error.message);
        console.error("Status:", error.response?.status);
        console.error("Details:", error.response?.data);

        return null;
    }
}

//--------------------------------------------------------------------------------------------------------------
  //! why cant Express do this part?
  //* Express receives requests coming into your server (the routes).
  //*  Calling Gemini is an -- outgoing -- request from your server, so you need an HTTP client
  //* .fetch is one, and the other common choice is Axios, which your team already uses on the frontend.
//-----------------------------------------------------------------------------------------------------------------
//! why did i use axios instead of fetch?
//*Less code fetch has more code lines which crowds the file for no reason  
//* built in timeouts 
//* better error handling (fetch only rejects on network errors, not HTTP errors like 404 or 500)
