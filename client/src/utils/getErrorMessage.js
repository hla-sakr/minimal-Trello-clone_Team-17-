/*When the server replies { success: false, message: "..." },
 axios hides it at error.response.data.message.
 This function digs it out so every page doesn't repeat that.*/

//err.response exists when the server answered with an error.
//err.request without a response means the server never answered
// (it's off, or CORS is blocking it)

export default function getErrorMessage(err) {
  if (err.response?.data?.message)
    return err.response.data.message;
  if (err.request)
    return "Cannot reach the server. Is it running?";
  return "Something went wrong";
}