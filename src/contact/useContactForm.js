import { useState } from "react";
import { sendMessage, validate } from "./sendMessage";

const EMPTY = { name: "", email: "", message: "", leave_empty: "" };

/**
 * Contact form logic with no styling, so any design can use it.
 *
 *   const { values, errors, status, onChange, onSubmit } = useContactForm();
 *
 * status is "idle", "sending", "sent" or "error". What was typed is kept when
 * sending fails. Render a visually hidden input named "leave_empty" with
 * tabIndex={-1} and autoComplete="off" as the spam trap.
 * Its name must not be one that browsers fill in by themselves, such as "company".
 */
export function useContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");

  const onChange = ({ target: { name, value } }) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
    if (status !== "sending") setStatus("idle");
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (status === "sending") return;

    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus("sending");
    try {
      await sendMessage(values);
      setValues(EMPTY);
      setStatus("sent");
    } catch (error) {
      console.error("Contact form failed", error);
      setStatus("error");
    }
  };

  return { values, errors, status, onChange, onSubmit };
}
