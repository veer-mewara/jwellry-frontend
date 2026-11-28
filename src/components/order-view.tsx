"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { formatINR } from "@/lib/pricing";
import { useSiteSettings } from "@/components/site-settings-provider";
import { getSavedOrderEmail, orderStatusLabel, saveOrderEmail } from "@/lib/orders";

interface OrderData {
  uuid: string;
  order_number: string;
  status: string;
  payment_status: string;
  email: string;
  grand_total: number | string;
  /** Saved when the order was placed; later price changes never touch these. */
  subtotal?: number | string;
  shipping_total?: number | string;
  coupon_discount?: number | string;
  created_at: string;
  items: Array<{
    id?: number;
    name: string;
    sku: string;
    quantity: number;
    unit_price: number | string;
    line_total: number | string;
  }>;
  timeline: Array<{ status: string; note?: string | null; created_at: string }>;
  shipment?: { courier: string | null; awb: string; tracking_url: string | null } | null;
  /** Printable GST invoice, once the order has been delivered (null before, and after a cancellation or refund). */
  invoice_url?: string | null;
}

type State =
  | { kind: "loading" }
  | { kind: "needEmail"; error?: string }
  | { kind: "error"; message: string }
  | { kind: "ready"; order: OrderData };

/** Emailed links carry the email after # so it never reaches a server; junk is ignored. */
function emailFromHash(): string {
  const value = new URLSearchParams(window.location.hash.slice(1)).get("email")?.trim() ?? "";
  return /^[^\s@�]+@[^\s@�]+\.[^\s@�]+$/.test(value) ? value : "";
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

/**
 * Items, coupon and total as saved with the order, so a total below the items is explained.
 * Older API responses without the amounts fall back to the line totals.
 */
function OrderAmounts({ order }: { order: OrderData }) {
  const total = Number(order.grand_total);
  const items = order.subtotal !== undefined
    ? Number(order.subtotal)
    : order.items.reduce((sum, item) => sum + Number(item.line_total), 0);
  const shipping = Number(order.shipping_total ?? 0);
  const coupon = order.coupon_discount !== undefined
    ? Number(order.coupon_discount)
    : Math.max(0, Math.round((items + shipping - total) * 100) / 100);

  return (
    <div className="orderAmounts" role="region" aria-label="Amount">
      <div><span>Items</span><span>{formatINR(items)}</span></div>
      {coupon > 0 && <div><span>Coupon discount</span><span>−{formatINR(coupon)}</span></div>}
      {shipping > 0 && <div><span>Shipping</span><span>{formatINR(shipping)}</span></div>}
      <div className="orderAmountsTotal"><span>Order total</span><span>{formatINR(total)}</span></div>
    </div>
  );
}

export function OrderView({
  uuid,
  queryEmail,
  placed,
}: {
  uuid: string;
  queryEmail: string;
  placed: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { name: storeName } = useSiteSettings();
  const [email, setEmail] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const linkEmail = emailFromHash() || queryEmail;
      const known = linkEmail || getSavedOrderEmail(uuid);
      if (linkEmail) {
        // Keep the email out of the address bar, history and referrers.
        saveOrderEmail(uuid, linkEmail);
        const params = new URLSearchParams(window.location.search);
        params.delete("email");
        const rest = params.toString();
        router.replace(rest ? `${pathname}?${rest}` : pathname, { scroll: false });
      }
      if (known) setEmail(known);
      else setState({ kind: "needEmail" });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [uuid, queryEmail, router, pathname]);

  useEffect(() => {
    if (!email) return;
    const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
    if (!base) {
      const timer = window.setTimeout(
        () => setState({ kind: "error", message: "The store API is not configured." }),
        0,
      );
      return () => window.clearTimeout(timer);
    }

    const controller = new AbortController();
    void fetch(`${base}/api/orders/${encodeURIComponent(uuid)}`, {
      // In a header, not the URL, so it stays out of server logs.
      headers: { Accept: "application/json", "X-Order-Email": email },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (response.status === 404 || response.status === 422) {
          setState({
            kind: "needEmail",
            error: "We could not find an order with that email. Please check the address used at checkout.",
          });
          return;
        }
        if (!response.ok) throw new Error("failed");
        const payload = (await response.json()) as { data: OrderData };
        saveOrderEmail(uuid, email);
        setState({ kind: "ready", order: payload.data });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({ kind: "error", message: "We could not load your order right now. Please try again shortly." });
      });

    return () => controller.abort();
  }, [email, uuid, attempt]);

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("email") || "").trim();
    if (!value) return;
    setState({ kind: "loading" });
    setEmail(value);
    setAttempt((count) => count + 1);
  }

  if (state.kind === "loading") {
    return <div className="emptyState cartEmpty"><p role="status">Loading your order…</p></div>;
  }

  if (state.kind === "error") {
    return (
      <div className="emptyState cartEmpty">
        <h2>Something went wrong.</h2>
        <p>{state.message}</p>
        <Link href="/shop" className="button buttonDark">Continue shopping</Link>
      </div>
    );
  }

  if (state.kind === "needEmail") {
    return (
      <div className="emptyState cartEmpty">
        <h2>Enter the email used for this order</h2>
        <p>We use it to confirm the order belongs to you.</p>
        <form className="orderEmailForm" onSubmit={submitEmail}>
          <input required type="email" name="email" autoComplete="email" placeholder="you@example.com" aria-label="Email address" />
          <button className="button buttonDark" type="submit">View order</button>
        </form>
        {state.error && <p className="integrationNotice" role="alert">{state.error}</p>}
      </div>
    );
  }

  const { order } = state;
  return (
    <div className="orderPage">
      {placed && (
        <p className="integrationNotice" role="status">
          Thank you for choosing {storeName}. Your order has been placed and we will send updates to {order.email}.
        </p>
      )}
      <section className="accountPanel">
        <h2>Order {order.order_number}</h2>
        <dl className="orderFacts">
          <div><dt>Placed on</dt><dd>{formatDate(order.created_at)}</dd></div>
          <div><dt>Order status</dt><dd>{orderStatusLabel(order.status)}</dd></div>
          <div><dt>Payment</dt><dd>{orderStatusLabel(order.payment_status)}</dd></div>
          <div><dt>Total</dt><dd>{formatINR(Number(order.grand_total))}</dd></div>
          {order.shipment && (
            <div><dt>Courier</dt><dd>{order.shipment.courier || "Assigned courier"} · AWB {order.shipment.awb}</dd></div>
          )}
        </dl>
        {(order.shipment?.tracking_url || order.invoice_url) && (
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            {order.shipment?.tracking_url && (
              <a href={order.shipment.tracking_url} target="_blank" rel="noopener noreferrer" className="button buttonDark">
                <i className="ri-truck-line" /> Track your parcel
              </a>
            )}
            {order.invoice_url && (
              <a href={order.invoice_url} target="_blank" rel="noopener noreferrer" className="button buttonOutline">
                <i className="ri-file-text-line" /> Download invoice
              </a>
            )}
          </div>
        )}
      </section>
      <section className="accountPanel">
        <h2>Items</h2>
        <div className="accountOrders">
          {order.items.map((item, index) => (
            <div key={item.id ?? `${item.sku}-${index}`}>
              <span><b>{item.name}</b><small>SKU {item.sku} · Qty {item.quantity} × {formatINR(Number(item.unit_price))}</small></span>
              <span><b>{formatINR(Number(item.line_total))}</b></span>
            </div>
          ))}
        </div>
        <OrderAmounts order={order} />
      </section>
      {order.timeline.length > 0 && (
        <section className="accountPanel">
          <h2>Progress</h2>
          <ol className="orderTimeline">
            {order.timeline.map((event, index) => (
              <li key={`${event.status}-${event.created_at}-${index}`}>
                <b>{orderStatusLabel(event.status)}</b>
                <small>{formatDate(event.created_at)}</small>
                {event.note && <p>{event.note}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}
      <Link href="/shop" className="button buttonDark">Continue shopping</Link>
    </div>
  );
}
