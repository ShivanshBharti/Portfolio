// EmailJS ids are meant to be public. The recipient address is not here: it is
// set in the "To Email" field of the template in the EmailJS dashboard.
const SERVICE_ID = "service_wygncif";
const TEMPLATE_ID = "template_llhdmhc";
const PUBLIC_KEY = "K_eSEfisv-u0m6BEl";

export const LIMITS = { name: 100, email: 254, message: 5000 };

const LABELS = { name: "your name", email: "your email", message: "a message" };

/** Returns { field: "what to fix" }, or {} when the form is valid. */
export function validate(values) {
  const errors = {};
  for (const [field, limit] of Object.entries(LIMITS)) {
    const value = (values[field] ?? "").trim();
    if (!value) errors[field] = `Please enter ${LABELS[field]}.`;
    else if (value.length > limit)
      errors[field] = `Please keep this under ${limit} characters.`;
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Please enter a valid email address.";
  return errors;
}

export async function sendMessage(values) {
  // Only bots should fill in this hidden field. If a browser ever does it for a person, they must hear that nothing was sent.
  if (values.leave_empty) throw new Error("The hidden field was filled in, so nothing was sent.");

  // Loaded only now: EmailJS reads localStorage as it loads, which throws where the browser blocks storage.
  const { default: emailjs } = await import("@emailjs/browser");
  const name = values.name.trim(), email = values.email.trim();
  await emailjs.send(
    SERVICE_ID,
    TEMPLATE_ID,
    {
      to_name: "Shivansh",
      // Both spellings, because EmailJS's own templates use {{name}} and {{email}}.
      from_name: name,
      from_email: email,
      name,
      email,
      title: `Message from ${name}`,
      time: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }),
      message: values.message.trim(),
    },
    { publicKey: PUBLIC_KEY, blockHeadless: true },
  );
}
