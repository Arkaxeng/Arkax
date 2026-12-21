export const INQUIRY_URL = "https://api.web3forms.com/submit";
const CLIENT_ACCESS_KEY = '046824f6-5676-4432-be17-6d3a4a5b613b';
export async function sendInquiry(d: FormData) {
  const field = (name: string) => String(d.get(name) ?? "").trim();
  const service = field("type");
  const response = await fetch(INQUIRY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      access_key: CLIENT_ACCESS_KEY,
      subject: "ARKAX project inquiry — " + service,
      name: field("name"), email: field("email"), phone: field("phone"),
      property_city: field("city"), service,
      available_information: d.getAll("available").join(", ") || "Not indicated",
      visit: d.has("visit") ? "Possible" : "Not indicated",
      consent: "Yes", message: field("message"), source: "ARKAX Engineering Website"
    }),
  });
  const result = await response.json();
  if (!response.ok || !(result.success || result.ok)) throw new Error("Inquiry was not accepted");
}
