import type { Metadata } from "next";
import Image from "next/image";
import { Fragment } from "react";
import { ContactForm } from "@/components/contact-form";
import { getPublicSettings } from "@/lib/public-settings";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with the team for questions about our jewellery, your order or a custom piece. Visit our store or send a message.",
};



export default async function ContactPage() {
  const { site } = await getPublicSettings();
  const addressLines = site.address.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return (
    <>

      <div className="contact-page-wrapper">
        <section className="hero-section">
          <Image src="/assets/img/hero-bg-2.jpg" alt="Contact us" fill priority sizes="100vw" className="hero-img" />
          <div className="hero-content">
            <h1>Contact Us</h1>
            <p>We&apos;re here to help you with any questions about our jewellery, your orders, or our services.</p>
          </div>
        </section>

        <section className="contact-container">
          <div className="contact-grid">
            <div className="contact-info">
              <div>
                <h2>Let&apos;s talk.</h2>
                <p>Whether you&apos;re looking for the perfect piece, have questions about our jewelry, or need assistance with an order, we&apos;re here to help. Our team is always happy to assist you.</p>
                
                <div className="info-item">
                  <i className="ri-map-pin-line"></i>
                  <div>
                    <h4>Visit Us</h4>
                    <p>
                      {addressLines.map((line, index) => (
                        <Fragment key={index}>
                          {index > 0 && <br />}
                          {line}
                        </Fragment>
                      ))}
                    </p>
                  </div>
                </div>
                
                <div className="info-item">
                  <i className="ri-phone-line"></i>
                  <div>
                    <h4>Call Us</h4>
                    <a href={`tel:${site.supportPhone.replace(/\s/g, "")}`}>{site.supportPhone}</a>
                  </div>
                </div>
                
                <div className="info-item">
                  <i className="ri-mail-send-line"></i>
                  <div>
                    <h4>Email Us</h4>
                    <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
                  </div>
                </div>
                
                <div className="info-item">
                  <i className="ri-time-line"></i>
                  <div>
                    <h4>Hours</h4>
                    <p>Monday–Saturday<br/>10:00 AM – 7:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
            
            <ContactForm />
          </div>
        </section>
      </div>
    </>
  );
}
