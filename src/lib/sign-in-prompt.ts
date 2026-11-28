/** Sign-in page that brings the shopper back to where they are now. */
export function signInHref(): string {
  const here = `${window.location.pathname}${window.location.search}`;
  return `/account?next=${encodeURIComponent(here)}`;
}

/**
 * A styled popup asking a signed-out shopper to sign in (e.g. before saving to the wishlist),
 * with "Sign in" opening the sign-in page and "Not now" leaving them where they are.
 */
export async function promptSignIn(message: string, go: (href: string) => void = (href) => window.location.assign(href)): Promise<void> {
  const { default: Swal } = await import("sweetalert2");
  const result = await Swal.fire({
    icon: "info",
    title: "Please sign in",
    text: message,
    showCancelButton: true,
    confirmButtonText: "Sign in",
    cancelButtonText: "Not now",
    confirmButtonColor: "#201b18",
    reverseButtons: true,
  });
  if (result.isConfirmed) go(signInHref());
}
