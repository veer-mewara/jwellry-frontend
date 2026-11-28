"use client";

import { useState, FormEvent } from "react";

const THANK_YOU = "Thank you for reaching out to us. We truly appreciate your interest and look forward to assisting you. Our team will be in touch with you shortly.";

export function ContactForm() {
  const [status, setStatus] = useState({ loading: false, message: "" });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
    if (!apiBase) {
      setStatus({ loading: false, message: "Submission is disabled currently." });
      return;
    }

    setStatus({ loading: true, message: "" });
    try {
      const response = await fetch(`${apiBase}/api/contact`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Failed to send message");
      
      setStatus({ loading: false, message: "" });
      form.reset();
      // A styled popup, not a browser alert; failures stay under the form so they can be fixed.
      const { default: Swal } = await import("sweetalert2");
      void Swal.fire({ icon: "success", title: "Message sent", text: THANK_YOU, confirmButtonText: "Close", confirmButtonColor: "#201b18" });
    } catch (error) {
      setStatus({ loading: false, message: error instanceof Error ? error.message : "Failed to send message" });
    }
  }

  return (
            <div className="contact-form-wrapper">
              <h3>Send a Message</h3>
              <p>Fill out the form below and we&apos;ll get back to you as soon as possible.</p>
              
              <form onSubmit={handleSubmit}>
                <div className="form-grid-contact">
                  <div className="form-group-contact">
                    <label>First Name</label>
                    <input required name="first_name" className="form-input-contact" placeholder="Jane" autoComplete="given-name" />
                  </div>
                  <div className="form-group-contact">
                    <label>Last Name</label>
                    <input required name="last_name" className="form-input-contact" placeholder="Doe" autoComplete="family-name" />
                  </div>
                  <div className="form-group-contact full">
                    <label>Email Address</label>
                    <input required type="email" name="email" className="form-input-contact" placeholder="jane@example.com" autoComplete="email" />
                  </div>
                  <div className="form-group-contact full">
                    <label>Message</label>
                    <textarea required name="message" className="form-input-contact" placeholder="How can we help you today?" />
                  </div>
                </div>
                <button type="submit" className="submit-btn-contact" disabled={status.loading}>
                  {status.loading ? "Sending..." : <>Send Message <i className="ri-arrow-right-line"></i></>}
                </button>
                {status.message && <p className="integrationNotice mt-4" style={{ marginTop: "1rem" }} role="alert">{status.message}</p>}
              </form>
            </div>
  );
}
