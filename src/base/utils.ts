import axios from "axios";

async function imageUrlToDataUrl(
  imageUrl: string,
): Promise<string | undefined> {
  const response = await axios.get(imageUrl, {
    responseType: "arraybuffer",
    timeout: 60_000,
  });
  if (response.status === 200) {
    const contentType = response.headers["content-type"] || "image/png";
    const base64 = Buffer.from(response.data).toString("base64");
    return `data:${contentType};base64,${base64}`;
  }
}
