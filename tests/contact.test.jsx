// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import emailjs from "@emailjs/browser";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { validate } from "../src/contact/sendMessage";
import { useContactForm } from "../src/contact/useContactForm";

vi.mock("@emailjs/browser", () => ({ default: { send: vi.fn() } }));

const good = { name: "Asha", email: "asha@example.com", message: "Hello" };

function Form() {
  const { values, errors, status, onChange, onSubmit } = useContactForm();
  return (
    <form onSubmit={onSubmit} aria-label="contact">
      {Object.keys(values).map((name) => (
        <input key={name} name={name} aria-label={name} value={values[name]} onChange={onChange} />
      ))}
      <p data-testid="status">{status}</p>
      <p data-testid="errors">{Object.values(errors).filter(Boolean).join(" ")}</p>
    </form>
  );
}

const fill = (values) => {
  for (const [name, value] of Object.entries(values))
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
};
const submit = () => act(async () => { fireEvent.submit(screen.getByRole("form")); });
const status = () => screen.getByTestId("status").textContent;

beforeEach(() => { emailjs.send.mockReset().mockResolvedValue({ status: 200 }); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

test("validate names each bad field", () => {
  expect(validate(good)).toEqual({});
  expect(Object.keys(validate({}))).toEqual(["name", "email", "message"]);
  expect(validate({ ...good, email: "asha@" }).email).toBeTruthy();
  expect(validate({ ...good, name: "  " }).name).toBeTruthy();
  expect(validate({ ...good, message: "x".repeat(5001) }).message).toBeTruthy();
});

test("a valid message is sent once, without a recipient, and the form clears", async () => {
  render(<Form />);
  fill(good);
  await submit();
  expect(emailjs.send).toHaveBeenCalledTimes(1);
  expect(emailjs.send.mock.calls[0][2]).toEqual({
    to_name: "Shivansh", from_name: "Asha", from_email: "asha@example.com", message: "Hello",
    name: "Asha", email: "asha@example.com", title: "Message from Asha", time: expect.any(String),
  });
  expect(status()).toBe("sent");
  expect(screen.getByLabelText("message").value).toBe("");
});

test("an invalid form is not sent", async () => {
  render(<Form />);
  fill({ ...good, email: "nope" });
  await submit();
  expect(emailjs.send).not.toHaveBeenCalled();
  expect(screen.getByTestId("errors").textContent).toContain("valid email");
});

test("a failed send keeps what was typed", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  emailjs.send.mockRejectedValue(new Error("offline"));
  render(<Form />);
  fill(good);
  await submit();
  expect(status()).toBe("error");
  expect(screen.getByLabelText("message").value).toBe("Hello");
});

test("a filled spam trap sends nothing and never claims that it did", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  render(<Form />);
  fill({ ...good, leave_empty: "Bot Inc" });
  await submit();
  expect(emailjs.send).not.toHaveBeenCalled();
  expect(status()).toBe("error");
  expect(screen.getByLabelText("message").value).toBe("Hello");
});
